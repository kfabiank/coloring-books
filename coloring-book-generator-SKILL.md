---
name: coloring-book-generator
description: Generate professional children's coloring book illustrations using fal.ai. Use this skill when you need to create or automate the generation of black and white line art illustrations for coloring books, especially when working with batches of prompts or specifications. Perfect for converting coloring book page concepts into actual illustrated pages, managing the generation workflow, tracking progress, and ensuring quality standards are met.
compatibility: fal.ai API access, Python 3.7+
---

# Coloring Book Illustration Generator

This skill automates the creation of professional children's coloring book illustrations using fal.ai's image generation models. It handles batch processing, quality checking, and organized output management.

## Prerequisites

Before using this skill, you need:

1. **fal.ai API Key**
   - Sign up at [fal.ai](https://fal.ai)
   - Get your API key from your account settings
   - Set as environment variable: `export FAL_API_KEY="your_key_here"`

2. **Python Libraries**
   ```bash
   pip install requests python-dotenv pillow
   ```

3. **Prompts File** (optional but recommended)
   - If you have a coloring book prompts file, have it ready
   - Format: text file with prompts, or JSON with structured data

## How to Use This Skill

### 1. Generate a Single Image

**When to use:** Testing the generation or creating individual pages

```
I want to generate a coloring book illustration for this prompt:
"A cute, friendly cartoon butterfly with simple patterned wings landing on a large sunflower..."
```

The skill will:
- Enhance your prompt with coloring book specifications
- Generate a black and white line art image via fal.ai
- Save the image with quality metadata
- Validate against quality standards

### 2. Generate Batch from Prompts File

**When to use:** Creating multiple pages at once from your prompts file

```
Generate coloring book pages 1-10 from my prompts file,
save to the coloring-book folder
```

The skill will:
- Read your prompts file
- Generate images for pages 1-10
- Organize files as Page_01.png, Page_02.png, etc.
- Create a tracking spreadsheet
- Report progress and quality scores

### 3. Generate with Custom Settings

**When to use:** Fine-tuning the generation process

```
Generate all butterfly pages (1-5) with:
- Use FLUX model
- High quality output
- Save to /path/to/folder
- Include quality report
```

The skill will:
- Use your specified model
- Apply your quality preferences
- Generate and organize
- Create detailed quality report

### 4. Resume Interrupted Generation

**When to use:** If generation was interrupted and you need to continue

```
Resume coloring book generation from page 15
```

The skill will:
- Check what's already been generated
- Skip completed pages
- Continue from where it stopped
- Update tracking

## Understanding the Process

### The Generation Workflow

1. **Prompt Enhancement**
   - Takes your base prompt
   - Adds coloring book specifications automatically:
     - "Black and white line art only"
     - "Thick bold outlines"
     - "No shading or colors"
     - "Easy for kids 4-8 years"
   - Sends to fal.ai

2. **Generation**
   - fal.ai creates the image
   - Returns high-resolution PNG
   - Typical time: 10-30 seconds per image

3. **Quality Validation**
   - Checks against 5-point standard:
     - ☑ Black and white only (no colors)
     - ☑ Thick bold lines
     - ☑ No shading
     - ☑ Centered & simple
     - ☑ Kid-friendly
   - Flags images needing regeneration

4. **Organization**
   - Saves with consistent naming: Page_01.png, Page_02.png, etc.
   - Creates metadata file with generation details
   - Updates tracking spreadsheet

### Quality Assurance

Each generated image is validated against these criteria:

- **Color Check**: Pure black & white, no colors or gray
- **Line Quality**: Thick, bold outlines (not thin or delicate)
- **Shading Check**: Zero grayscale, pure line art
- **Composition**: Centered subject, adequate white space
- **Age Appropriateness**: Friendly faces, easy to color

Images that fail quality checks are:
- Flagged in the report
- Marked for manual review or regeneration
- Not included in final batch (by default)

## Model Selection

fal.ai offers several models. For coloring books, recommended options:

| Model | Best For | Time | Cost |
|-------|----------|------|------|
| FLUX | Best quality line art | 20-30s | Standard |
| Stable Diffusion 3 | Quick generation | 10-15s | Economical |
| FLUX Pro | Highest quality | 30-45s | Premium |

Default: **FLUX** (best balance of quality and speed)

To use a different model:
```
Generate with model: stable-diffusion-3
```

## Output Organization

### File Structure

```
coloring-book/
├── images/
│   ├── Page_01_Butterfly_on_Flower.png
│   ├── Page_02_Butterfly_Garden.png
│   ├── Page_03_Butterfly_with_Stripes.png
│   └── ...
├── metadata/
│   ├── generation_log.json
│   └── quality_report.json
└── tracking.xlsx
```

### Tracking Spreadsheet

The tracking.xlsx file includes:
- Page number
- Prompt (truncated)
- Generated filename
- Quality score (0-5)
- Status (✓ Pass / ⚠ Review / ✗ Fail)
- Generation timestamp
- Regeneration notes

## Common Workflows

### Workflow 1: Generate All 30 Pages

```
Generate all 30 coloring book pages from my prompts file,
save to my coloring-book folder,
create quality report,
stop on failures and flag for review
```

**Time estimate:** 10-15 minutes total
**Cost estimate:** ~$1-3 USD (depending on model)

### Workflow 2: Generate by Category

```
Generate butterfly pages (1-5) first,
then flowers (6-10),
then animals (11-18)
```

Allows you to check quality after each batch before continuing.

### Workflow 3: Selective Regeneration

```
Regenerate pages that failed quality check (pages 3, 7, 12),
use higher quality model,
save to same location (overwrite)
```

## Troubleshooting

### Image Quality Issues

**Problem:** Generated images have thin lines or aren't bold enough

**Solution:**
```
Regenerate with enhanced prompt:
"Regenerate page 5 with emphasis: THICK bold black outlines,
lines must be clearly visible and not thin"
```

**Problem:** Images have colors or gray shading

**Solution:**
```
Regenerate page X with strict requirement:
"Pure black and white ONLY, absolutely no colors or gray,
line art only"
```

### Generation Failures

**Problem:** fal.ai API times out or returns error

**Solution:**
- Check API key is set correctly
- Verify internet connection
- Try again (temporary API issues are rare)
- Check fal.ai status page

**Problem:** Out of API credits

**Solution:**
- Purchase credits on fal.ai dashboard
- Resume generation when credits are added

### Organization Issues

**Problem:** Need to reorganize or rename files

**Solution:**
```
The skill can reorganize existing images:
"Reorganize the generated images in my coloring-book folder
with consistent naming (Page_01, Page_02, etc.)"
```

## Advanced Options

### Custom Prompt Enhancements

If you want specific additional requirements:

```
Generate with custom style notes:
"Include style: whimsical and playful,
but keep it simple for 4-8 year olds"
```

### Batch Size Control

```
Generate 30 pages in batches of 5,
with 10-second delay between batches
(reduces API load)
```

### Quality Threshold

```
Generate all pages but only mark as "Done" if they score 4/5 or higher on quality check,
flag 3/5 and below for review
```

## Tips for Best Results

1. **Start small:** Generate 1-2 pages first to verify settings
2. **Review early:** Check quality of first batch before full run
3. **Use consistent prompts:** Prompts from the standard coloring book list work best
4. **Allow time:** Batch generation takes time; plan accordingly
5. **Track progress:** Use the tracking spreadsheet to monitor
6. **Save outputs:** Keep a backup of generated images

## Next Steps After Generation

Once all images are generated:

1. **Review the tracking spreadsheet** to see quality scores
2. **Manually check flagged images** (any with score < 4/5)
3. **Decide on regenerations** for images that need improvement
4. **Organize final batch** for printing or digital distribution
5. **Create PDF** (optional) - combine all pages into a printable booklet

## Questions or Issues?

- Check the quality report for details on any flagged images
- Review the generation log for error messages or issues
- Consult the coloring book guidelines in your prompts file for style reference