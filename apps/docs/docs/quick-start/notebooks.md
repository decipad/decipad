---
sidebar_position: 0
---

# Notebooks

Decipad Notebooks combine numbers and narrative to share insights on data. <br />
Create a new notebook by clicking `+ New Notebook` on the top right of your [workspace](http://app.decipad.com/).

import YouTubePlayer from '@site/src/components/VideoCards/videos';
import AutoplayLoopVideo from '@site/src/components/AutoplayLoopVideo/AutoplayLoopVideo';

<YouTubePlayer videoId="HgonzbhFWLA" thumbnailUrl="/docs/img/thumbnails/thumbnail-welcome.png" />

## Notebook Features

---

import {
newNotebookBadge,
GridContainer,
Card,
} from '@site/src/components/GalleryCards';

<GridContainer>
  <Card title="Formulas" notebook="/docs/quick-start/formulas" description="Create quick calculations people can follow." />

  <Card title="Tables" notebook="/docs/quick-start/tables" description="Organize data and create quick calculations." />

  <Card title="Charts" notebook="/docs/quick-start/charts" description="Create quick visualizations for your data." />

  <Card title="Data Views" notebook="/docs/quick-start/data-views" description="Pivot your data to quickly highlight information." />

  <Card title="Interactive Widgets" notebook="/docs/quick-start/widgets" description="Explore data in real-time and create interactive notebooks." />

  <Card title="Inline Results" notebook="/docs/quick-start/inline-results" description="Explain results and conclusions." />

  <Card title="Data Integrations" notebook="/docs/integrations/basics" description="Quickly import data to analyze and visualize." />

  <Card title="Embed on Decipad" notebook="/docs/quick-start/embed-on-decipad" description="Embed from external websites into Decipad." />
</GridContainer>

## Notebook Blocks

---

On Decipad everything is a block, that you can combine to present and analyze your data.

1. **Add New Blocks**:
   To add a new block, click the + button located next to an empty line. Alternatively, use the keyboard shortcut by typing `/` on a new empty line. Select the desired block from the menu that appears.

2. **Delete Blocks**:
   To delete a block, hover over the block and click the `⸬` button that appears on its left. Choose `Delete` from the options.

3. **Move Blocks**:
   To move a block, hold the `⸬` button that appears on the left of the block, and drag the block to the desired position indicated by a blue line. You can stack side-by-side widgets, paragraphs, callouts, quotes, and images.

4. **Duplicate Blocks**:
   To duplicate a block, hover over the block and click the `⸬` button that appears, then select `Duplicate`.

5. **Hide Blocks from Notebook Readers**:
   To hide a block from readers, select "Hide from reader". This will hide the block for collaborators with the "Reader" role, the pulished view, and when the document is embedded. The block will fade, and a hidden icon will appear on the left of the block.

6. **Transform Blocks**:
   To transform a block, hover over the block and click the `⸬` button that appears. Select "Turn into" to change the type of your block.

## Notebook Tabs

---

<YouTubePlayer videoId="LtMIT095exc" thumbnailUrl="/docs/img/thumbnails/thumbnail-tabs.png" />

<br />

Organize your notebook blocks into separate tabs.

1. **Add Tabs:**
   Click the `Add tab` button at the bottom of your notebooks. Choose a new name for your tab and press enter to confirm. To delete a tab, select it, click the dropdown next to its name, and choose `Delete tab`. To update the tab's icon, click on it and choose a new one. You can also reorder your tabs using `Move tab` in the dropdown menu.

2. **Move Blocks Between Tabs:**
   Select the block or blocks you want to move. Click the `⸬` button that appears on the left of the block selection. Choose `Move to tab` and select the new tab.

3. **Hide Tabs from Notebooks Readers**
   Select the tab you want to hide. Click the dropdown next to its name. Choose `Hide from readers`. This will hide the tab for collaborators with the "Reader" role, the published view, and when the document is embedded.

## Notebook Layouts

---

<AutoplayLoopVideo
  src="https://decipad-docs.s3.eu-west-2.amazonaws.com/videos/layouts3.mov"
  playbackSpeed={1.8}
/>

To create custom layouts, follow these steps:

1. **Stacking Blocks Side by Side:**
   To arrange blocks side by side, drag a widget or text block next to another until a vertical line appears. This feature lets you create multiple columns and organize your notebook more efficiently. Note that tables, embeds, and sketches cannot be stacked. Alternatively, you can type `layout` in an empty paragraph, select `Layout` from the menu, and choose a multi-column layout to start adding content.

2. **Adjusting Block Width:**
   To make a block full-width, click the `⸬` button on the left side of the block when it’s selected. Then, choose `Full width` to expand the content margins. This is especially useful for large models, making them easier to read and navigate.

## Add Notebook Images

---

1. To add images to your notebook, simply type `/image` in an empty paragraph and select `Image` from the menu that appears. This will open the image uploader.

2. From there, you have several options:
   - Upload an image directly from your computer.
   - Paste a link to an image from the web.
   - Select GIFs from Giphy, Unsplash images, or generate AI images.
