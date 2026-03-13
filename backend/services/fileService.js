const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const logger = require('../config/logger');

/**
 * Extracts raw text from a PDF or TXT file.
 */
async function extractText(filePath, fileType) {
  if (fileType === 'txt') {
    return fs.readFileSync(filePath, 'utf-8');
  } else if (fileType === 'pdf') {
    const buffer = fs.readFileSync(filePath);
    const data = await pdfParse(buffer);
    return data.text;
  }
  throw new Error(`Unsupported file type: ${fileType}`);
}

/**
 * Counts words in a text string.
 */
function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Counts paragraphs (separated by blank lines).
 */
function countParagraphs(text) {
  return text.split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
}

/**
 * Counts sentences.
 */
function countSentences(text) {
  return (text.match(/[.!?]+/g) || []).length;
}

/**
 * Returns the top N most frequent keywords (ignoring common stop words).
 */
function extractKeywords(text, topN = 10) {
  const STOP_WORDS = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been',
    'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
    'could', 'should', 'may', 'might', 'shall', 'can', 'this', 'that',
    'these', 'those', 'it', 'its', 'we', 'they', 'you', 'he', 'she',
    'i', 'me', 'my', 'our', 'your', 'their', 'his', 'her', 'as', 'if',
    'then', 'so', 'not', 'no', 'up', 'out', 'about', 'more', 'also',
  ]);

  const words = text
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 3 && !STOP_WORDS.has(w));

  const freq = {};
  for (const w of words) {
    freq[w] = (freq[w] || 0) + 1;
  }

  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([word]) => word);
}

/**
 * Full file analysis: extracts all metrics.
 */
async function analyzeFile(filePath, fileType) {
  const text = await extractText(filePath, fileType);
  return {
    wordCount: countWords(text),
    paragraphCount: countParagraphs(text),
    sentenceCount: countSentences(text),
    characterCount: text.replace(/\s/g, '').length,
    topKeywords: extractKeywords(text, 10),
  };
}

module.exports = { analyzeFile };
