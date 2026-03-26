import { Readability } from '@mozilla/readability';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

const button = document.getElementById('btnUrlAnalyze');

function handleConvert() {
  console.log("Button was clicked!");
  alert("Button was clicked! Check the console for details.");
  // Your Turndown logic goes here
}

button.addEventListener('click', handleConvert);

// 1. Initialize Turndown with some common GitHub-flavored Markdown plugins
const turndownService = new TurndownService({
  headingStyle: 'atx',
  hr: '---',
  bulletListMarker: '-',
  codeBlockStyle: 'fenced'
});

turndownService.use(gfm); // Enable GitHub-flavored Markdown features like tables, strikethrough, and task lists


// 2. Listen for a request from the extension popup or background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getPageMarkdown") {
    try {
      const markdown = convertPageToMarkdown();
      sendResponse({ success: true, data: markdown });
    } catch (error) {
      sendResponse({ success: false, error: error.message });
    }
  }
  return true; // Keeps the message channel open for async responses
});

function convertPageToMarkdown() {
  // Clone the document so Readability doesn't mutate the live page
  const documentClone = document.cloneNode(true);
  
  // Use Readability to find the "Main Content"
  const reader = new Readability(documentClone);
  const article = reader.parse();

  if (!article) {
    throw new Error("Could not parse main content from this page.");
  }

  // Convert the cleaned HTML to Markdown
  // We include the title at the top for better organization
  const markdown = `# ${article.title}\n\n${turndownService.turndown(article.content)}`;
  
  return markdown;
}