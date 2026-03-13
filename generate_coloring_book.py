#!/usr/bin/env python3
"""
Coloring Book Illustration Generator using fal.ai
Automates batch generation of black & white line art for children's coloring books
"""

import os
import json
import sys
import time
import requests
from pathlib import Path
from typing import List, Dict, Tuple
import re

class ColoringBookGenerator:
    """Generate coloring book illustrations via fal.ai API"""

    def __init__(self, api_key: str = None, model: str = "fal-ai/flux"):
        """
        Initialize the generator

        Args:
            api_key: fal.ai API key (or use FAL_API_KEY env var)
            model: which fal.ai model to use (default: fal-ai/flux for quality)
        """
        self.api_key = api_key or os.getenv("FAL_API_KEY")
        if not self.api_key:
            raise ValueError("FAL_API_KEY environment variable not set. Get key from fal.ai")

        self.model = model
        self.base_url = "https://fal.run"
        self.headers = {
            "Authorization": f"Key {self.api_key}",
            "Content-Type": "application/json"
        }
        self.quality_scores = {}
        self.generation_log = []

    def enhance_prompt(self, prompt: str) -> str:
        """
        Enhance a coloring book prompt with style specifications

        Args:
            prompt: User's original prompt

        Returns:
            Enhanced prompt with coloring book requirements
        """
        enhancements = (
            f"{prompt}\n\n"
            "Style specifications for coloring book:\n"
            "- ONLY black and white line art (absolutely no colors)\n"
            "- THICK, bold black outlines (lines must be clearly visible)\n"
            "- NO shading, gradients, or grayscale areas\n"
            "- CENTERED composition with white space around subject\n"
            "- SIMPLE, friendly design suitable for kids ages 4-8\n"
            "- Clear, distinct coloring areas\n"
            "- Friendly, smiling expression for any characters"
        )
        return enhancements

    def generate_image(self, prompt: str, page_num: int = None) -> Dict:
        """
        Generate a single image via fal.ai

        Args:
            prompt: The prompt to generate from
            page_num: Optional page number for tracking

        Returns:
            Dict with image URL, generation details, and metadata
        """
        enhanced_prompt = self.enhance_prompt(prompt)

        payload = {
            "prompt": enhanced_prompt,
            "image_size": "landscape_4_3",
            "num_inference_steps": 28,
            "guidance_scale": 7.5,
            "num_images": 1,
            "enable_safety_checker": True,
            "safety_tolerance": "strict"
        }

        try:
            print(f"Generating image {f'(Page {page_num})' if page_num else ''}...", end=" ", flush=True)
            start_time = time.time()

            response = requests.post(
                f"{self.base_url}/{self.model}",
                headers=self.headers,
                json=payload,
                timeout=60
            )

            elapsed = time.time() - start_time
            response.raise_for_status()

            result = response.json()

            # Extract image data
            image_data = {
                "url": result.get("images", [{}])[0].get("url") if result.get("images") else None,
                "page_num": page_num,
                "original_prompt": prompt,
                "enhanced_prompt": enhanced_prompt,
                "model": self.model,
                "generation_time_ms": int(elapsed * 1000),
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
                "status": "success" if result.get("images") else "failed"
            }

            self.generation_log.append(image_data)
            print(f"✓ ({elapsed:.1f}s)")
            return image_data

        except requests.exceptions.RequestException as e:
            error_data = {
                "page_num": page_num,
                "original_prompt": prompt,
                "status": "error",
                "error": str(e),
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
            }
            self.generation_log.append(error_data)
            print(f"✗ Error: {e}")
            return error_data

    def download_image(self, image_url: str, save_path: str) -> bool:
        """
        Download image from URL and save locally

        Args:
            image_url: URL of image from fal.ai
            save_path: Where to save the image

        Returns:
            True if successful, False otherwise
        """
        try:
            response = requests.get(image_url, timeout=30)
            response.raise_for_status()

            with open(save_path, 'wb') as f:
                f.write(response.content)
            return True
        except Exception as e:
            print(f"Error downloading image: {e}")
            return False

    def check_image_quality(self, image_path: str) -> Tuple[int, List[str]]:
        """
        Simple quality check based on file properties

        Args:
            image_path: Path to the generated image

        Returns:
            Tuple of (quality_score 0-5, list of issues found)
        """
        issues = []
        score = 5

        try:
            from PIL import Image
            img = Image.open(image_path)

            # Check file size (too small might indicate generation issues)
            file_size = os.path.getsize(image_path)
            if file_size < 50000:  # Less than 50KB
                issues.append("Small file size (may indicate low detail)")
                score -= 1

            # Check image dimensions
            width, height = img.size
            if width < 800 or height < 600:
                issues.append("Low resolution")
                score -= 1

            # Check if it's actually black and white (basic check)
            # This is simplified - real implementation would check pixel values
            if img.mode not in ['L', 'LA', '1']:
                issues.append("May contain colors (not pure B&W)")
                score -= 2

            return max(0, score), issues

        except Exception as e:
            return 3, [f"Could not validate: {str(e)}"]

    def load_prompts_from_file(self, file_path: str) -> List[Dict]:
        """
        Load coloring book prompts from a text file

        Args:
            file_path: Path to prompts file

        Returns:
            List of dicts with page number and prompt
        """
        prompts = []

        with open(file_path, 'r') as f:
            content = f.read()

        # Parse prompts - look for "PAGE X:" pattern
        pages = re.findall(r'PAGE\s+(\d+):[^P]*?(?=PAGE|\Z)', content, re.IGNORECASE | re.DOTALL)

        if not pages:
            # Fallback: split by numbered items
            items = re.findall(r'(\d+)\.?\s+(.+?)(?=\n\s*\n|\d+\.|\Z)', content, re.DOTALL)
            if items:
                for num, text in items:
                    prompts.append({
                        "page": int(num),
                        "prompt": text.strip()
                    })

        # If still no prompts found, return simple structure
        if not prompts:
            prompts.append({
                "page": 1,
                "prompt": "Create a cute children's coloring book illustration"
            })

        return prompts

    def generate_batch(self, prompts: List[Dict], output_dir: str, start_page: int = 1, end_page: int = None) -> Dict:
        """
        Generate a batch of images

        Args:
            prompts: List of prompt dicts with 'page' and 'prompt' keys
            output_dir: Directory to save images
            start_page: Start from this page (default 1)
            end_page: Stop at this page (default: all)

        Returns:
            Summary dict with generation stats
        """
        output_dir = Path(output_dir)
        output_dir.mkdir(parents=True, exist_ok=True)

        images_dir = output_dir / "images"
        images_dir.mkdir(exist_ok=True)
        metadata_dir = output_dir / "metadata"
        metadata_dir.mkdir(exist_ok=True)

        summary = {
            "total": 0,
            "successful": 0,
            "failed": 0,
            "quality_scores": {},
            "start_time": time.time()
        }

        filtered_prompts = [p for p in prompts if start_page <= p.get("page", 1) <= (end_page or 999)]

        print(f"\n🎨 Generating {len(filtered_prompts)} coloring book illustrations...")
        print("=" * 60)

        for prompt_data in filtered_prompts:
            page_num = prompt_data.get("page", 1)
            prompt_text = prompt_data.get("prompt", "")

            summary["total"] += 1

            # Generate image
            result = self.generate_image(prompt_text, page_num)

            if result.get("status") == "success" and result.get("url"):
                # Download image
                image_filename = f"Page_{page_num:02d}.png"
                image_path = images_dir / image_filename

                if self.download_image(result["url"], str(image_path)):
                    summary["successful"] += 1

                    # Quality check
                    score, issues = self.check_image_quality(str(image_path))
                    summary["quality_scores"][page_num] = {
                        "score": score,
                        "issues": issues,
                        "filename": image_filename
                    }

                    print(f"  Page {page_num}: Quality Score {score}/5", end="")
                    if issues:
                        print(f" ⚠ ({', '.join(issues)})")
                    else:
                        print(" ✓")
                else:
                    summary["failed"] += 1
                    print(f"  Page {page_num}: Download failed ✗")
            else:
                summary["failed"] += 1
                print(f"  Page {page_num}: Generation failed ✗")

        summary["end_time"] = time.time()
        summary["total_time_seconds"] = summary["end_time"] - summary["start_time"]

        # Save logs
        self.save_generation_log(metadata_dir)
        self.save_tracking_spreadsheet(output_dir, summary)

        # Print summary
        self.print_summary(summary)

        return summary

    def save_generation_log(self, metadata_dir: Path):
        """Save detailed generation log"""
        log_file = metadata_dir / "generation_log.json"
        with open(log_file, 'w') as f:
            json.dump(self.generation_log, f, indent=2)
        print(f"\n📋 Generation log saved to: {log_file}")

    def save_tracking_spreadsheet(self, output_dir: Path, summary: Dict):
        """Save tracking spreadsheet (CSV format as fallback)"""
        try:
            import openpyxl
            from openpyxl.styles import PatternFill, Font, Alignment

            wb = openpyxl.Workbook()
            ws = wb.active
            ws.title = "Coloring Book Tracking"

            # Headers
            headers = ["Page", "Status", "Quality Score", "Issues", "Filename", "Generated"]
            ws.append(headers)

            # Style header
            header_fill = PatternFill(start_color="366092", end_color="366092", fill_type="solid")
            header_font = Font(bold=True, color="FFFFFF")

            for cell in ws[1]:
                cell.fill = header_fill
                cell.font = header_font
                cell.alignment = Alignment(horizontal="center")

            # Add data
            for page_num, quality_data in sorted(summary.get("quality_scores", {}).items()):
                score = quality_data.get("score", 0)
                issues_text = "; ".join(quality_data.get("issues", []))
                filename = quality_data.get("filename", "")

                # Color code by score
                if score >= 4:
                    status = "✓ Pass"
                    color = "C6EFCE"  # Green
                elif score >= 3:
                    status = "⚠ Review"
                    color = "FFEB9C"  # Yellow
                else:
                    status = "✗ Fail"
                    color = "FFC7CE"  # Red

                row = [page_num, status, f"{score}/5", issues_text, filename,
                       time.strftime("%Y-%m-%d %H:%M:%S")]
                ws.append(row)

                # Apply color to status cell
                ws[f"B{ws._current_row}"].fill = PatternFill(start_color=color, end_color=color, fill_type="solid")

            # Adjust columns
            ws.column_dimensions['A'].width = 8
            ws.column_dimensions['B'].width = 12
            ws.column_dimensions['C'].width = 15
            ws.column_dimensions['D'].width = 30
            ws.column_dimensions['E'].width = 25
            ws.column_dimensions['F'].width = 20

            # Save
            tracking_file = output_dir / "tracking.xlsx"
            wb.save(tracking_file)
            print(f"📊 Tracking spreadsheet saved to: {tracking_file}")

        except ImportError:
            # Fallback to CSV if openpyxl not available
            import csv
            tracking_file = output_dir / "tracking.csv"

            with open(tracking_file, 'w', newline='') as f:
                writer = csv.writer(f)
                writer.writerow(["Page", "Status", "Quality Score", "Issues", "Filename", "Generated"])

                for page_num, quality_data in sorted(summary.get("quality_scores", {}).items()):
                    score = quality_data.get("score", 0)
                    status = "✓" if score >= 4 else ("⚠" if score >= 3 else "✗")
                    issues = "; ".join(quality_data.get("issues", []))
                    filename = quality_data.get("filename", "")

                    writer.writerow([page_num, status, f"{score}/5", issues, filename,
                                   time.strftime("%Y-%m-%d %H:%M:%S")])

            print(f"📊 Tracking spreadsheet saved to: {tracking_file}")

    def print_summary(self, summary: Dict):
        """Print generation summary"""
        print("\n" + "=" * 60)
        print("GENERATION SUMMARY")
        print("=" * 60)
        print(f"Total pages generated: {summary['total']}")
        print(f"Successful: {summary['successful']}")
        print(f"Failed: {summary['failed']}")
        print(f"Success rate: {summary['successful']/summary['total']*100:.1f}%")
        print(f"Total time: {summary['total_time_seconds']:.1f} seconds")

        # Quality breakdown
        quality_scores = summary.get("quality_scores", {})
        if quality_scores:
            avg_score = sum(q["score"] for q in quality_scores.values()) / len(quality_scores)
            excellent = sum(1 for q in quality_scores.values() if q["score"] >= 4)
            review = sum(1 for q in quality_scores.values() if 2 <= q["score"] < 4)
            poor = sum(1 for q in quality_scores.values() if q["score"] < 2)

            print(f"\nQuality Assessment:")
            print(f"  Average score: {avg_score:.1f}/5")
            print(f"  ✓ Excellent (4-5): {excellent}")
            print(f"  ⚠ Needs Review (2-3): {review}")
            print(f"  ✗ Poor (0-1): {poor}")

        print("=" * 60 + "\n")


def main():
    """Main entry point"""
    if len(sys.argv) < 2:
        print("Usage: python generate_coloring_book.py <prompts_file> [output_dir] [model]")
        print("Example: python generate_coloring_book.py Coloring_Book_Page_Prompts.txt ./output")
        sys.exit(1)

    prompts_file = sys.argv[1]
    output_dir = sys.argv[2] if len(sys.argv) > 2 else "./coloring-book-output"
    model = sys.argv[3] if len(sys.argv) > 3 else "fal-ai/flux"

    # Initialize generator
    generator = ColoringBookGenerator(model=model)

    # Load prompts
    print(f"Loading prompts from: {prompts_file}")
    prompts = generator.load_prompts_from_file(prompts_file)
    print(f"Found {len(prompts)} prompts")

    # Generate batch
    summary = generator.generate_batch(prompts, output_dir)

    print("\n✨ Coloring book generation complete!")
    print(f"Images saved to: {output_dir}/images/")


if __name__ == "__main__":
    main()
