#!/usr/bin/env node

/**
 * Eudic MCP Server
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { getConfig } from './config.js';
import { EudicClient, SaveWordRequest } from './client.js';

const server = new Server(
  {
    name: 'eudic-mcp',
    version: '0.3.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'save_word',
        description: 'Save a word to Eudic study list with optional context and categorization',
        inputSchema: {
          type: 'object',
          properties: {
            word: {
              type: 'string',
              description: 'The word to save to Eudic study list'
            },
            language: {
              type: 'string',
              description: 'Language of the word',
              default: 'en'
            },
            star: {
              type: 'number',
              description: 'Star rating for the word (1-5)',
              minimum: 1,
              maximum: 5,
              default: 2
            },
            context_line: {
              type: 'string',
              description: 'Context sentence containing the word'
            },
            category_ids: {
              type: 'array',
              items: { type: 'number' },
              description: 'List of category IDs for organizing the word',
              default: [0]
            }
          },
          required: ['word']
        }
      },
      {
        name: 'get_words_list',
        description: 'Get a list of words from Eudic study list',
        inputSchema: {
          type: 'object',
          properties: {
            language: {
              type: 'string',
              description: 'Language of the words to retrieve',
              default: 'en'
            },
            category_id: {
              type: 'number',
              description: 'Category ID to filter words',
              default: 0
            },
            page: {
              type: 'number',
              description: 'Page number for pagination',
              minimum: 1,
              default: 1
            },
            page_size: {
              type: 'number',
              description: 'Number of words per page',
              minimum: 1,
              maximum: 100,
              default: 20
            }
          },
          required: []
        }
      },
      {
        name: 'get_word',
        description: 'Get details of a specific word from Eudic study list',
        inputSchema: {
          type: 'object',
          properties: {
            word: {
              type: 'string',
              description: 'The word to look up'
            },
            language: {
              type: 'string',
              description: 'Language of the word',
              default: 'en'
            }
          },
          required: ['word']
        }
      },
      {
        name: 'add_words_batch',
        description: 'Add multiple words to a category at once',
        inputSchema: {
          type: 'object',
          properties: {
            words: {
              type: 'array',
              items: { type: 'string' },
              description: 'Array of words to add'
            },
            language: {
              type: 'string',
              description: 'Language of the words',
              default: 'en'
            },
            category_id: {
              type: 'string',
              description: 'Category ID to add words to',
              default: '0'
            }
          },
          required: ['words']
        }
      },
      {
        name: 'delete_words_batch',
        description: 'Delete multiple words from a category at once',
        inputSchema: {
          type: 'object',
          properties: {
            words: {
              type: 'array',
              items: { type: 'string' },
              description: 'Array of words to delete'
            },
            language: {
              type: 'string',
              description: 'Language of the words',
              default: 'en'
            },
            category_id: {
              type: 'string',
              description: 'Category ID to delete words from',
              default: '0'
            }
          },
          required: ['words']
        }
      },
      {
        name: 'get_categories',
        description: 'Get all study list categories',
        inputSchema: {
          type: 'object',
          properties: {
            language: {
              type: 'string',
              description: 'Language of the categories',
              default: 'en'
            }
          },
          required: []
        }
      },
      {
        name: 'create_category',
        description: 'Create a new study list category',
        inputSchema: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Name of the new category'
            },
            language: {
              type: 'string',
              description: 'Language for the category',
              default: 'en'
            }
          },
          required: ['name']
        }
      },
      {
        name: 'update_category',
        description: 'Rename an existing category',
        inputSchema: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Category ID to rename'
            },
            name: {
              type: 'string',
              description: 'New name for the category'
            },
            language: {
              type: 'string',
              description: 'Language of the category',
              default: 'en'
            }
          },
          required: ['id', 'name']
        }
      },
      {
        name: 'delete_category',
        description: 'Delete a study list category',
        inputSchema: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Category ID to delete'
            },
            name: {
              type: 'string',
              description: 'Name of the category to delete'
            },
            language: {
              type: 'string',
              description: 'Language of the category',
              default: 'en'
            }
          },
          required: ['id', 'name']
        }
      }
    ]
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === 'save_word') {
    try {
      const config = getConfig();
      const client = new EudicClient(config);
      
      if (!args) {
        throw new Error('Arguments are required for save_word tool');
      }
      
      const saveRequest: SaveWordRequest = {
        word: args.word as string,
        language: args.language as string | undefined,
        star: args.star as number | undefined,
        context_line: args.context_line as string | undefined,
        category_ids: args.category_ids as number[] | undefined
      };

      const result = await client.saveWord(saveRequest);

      return {
        content: [
          {
            type: 'text',
            text: `Successfully saved word '${saveRequest.word}' to Eudic study list. Response: ${JSON.stringify(result, null, 2)}`
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error saving word to Eudic: ${error instanceof Error ? error.message : String(error)}`
          }
        ]
      };
    }
  } else if (name === 'get_words_list') {
    try {
      const config = getConfig();
      const client = new EudicClient(config);
      
      const wordsArgs = args || {};
      
      const wordsList = await client.getWordsList(
        wordsArgs.language as string | undefined,
        wordsArgs.category_id as number | undefined,
        wordsArgs.page as number | undefined,
        wordsArgs.page_size as number | undefined
      );

      return {
        content: [
          {
            type: 'text',
            text: `Retrieved ${wordsList.length} words from Eudic study list: [${wordsList.join(', ')}]`
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error getting words list from Eudic: ${error instanceof Error ? error.message : String(error)}`
          }
        ]
      };
    }
  } else if (name === 'get_word') {
    try {
      const config = getConfig();
      const client = new EudicClient(config);

      if (!args || !args.word) {
        throw new Error('Word parameter is required');
      }

      const language = (args.language as string) || 'en';
      const word = args.word as string;

      const wordDetails = await client.getWord(language, word);

      return {
        content: [
          {
            type: 'text',
            text: `Word Details:\n${JSON.stringify(wordDetails, null, 2)}`
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error getting word details: ${error instanceof Error ? error.message : String(error)}`
          }
        ]
      };
    }
  } else if (name === 'add_words_batch') {
    try {
      const config = getConfig();
      const client = new EudicClient(config);

      if (!args || !args.words) {
        throw new Error('Words array is required');
      }

      const language = (args.language as string) || 'en';
      const categoryId = (args.category_id as string) || '0';
      const words = args.words as string[];

      const message = await client.addWords({ language, category_id: categoryId, words });

      return {
        content: [
          {
            type: 'text',
            text: `${message}\nAdded ${words.length} words to category ${categoryId}`
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error adding words: ${error instanceof Error ? error.message : String(error)}`
          }
        ]
      };
    }
  } else if (name === 'delete_words_batch') {
    try {
      const config = getConfig();
      const client = new EudicClient(config);

      if (!args || !args.words) {
        throw new Error('Words array is required');
      }

      const language = (args.language as string) || 'en';
      const categoryId = (args.category_id as string) || '0';
      const words = args.words as string[];

      const message = await client.deleteWords({ language, category_id: categoryId, words });

      return {
        content: [
          {
            type: 'text',
            text: `${message}\nDeleted ${words.length} words from category ${categoryId}`
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error deleting words: ${error instanceof Error ? error.message : String(error)}`
          }
        ]
      };
    }
  } else if (name === 'get_categories') {
    try {
      const config = getConfig();
      const client = new EudicClient(config);

      const language = (args?.language as string) || 'en';

      const categories = await client.getCategories(language);

      return {
        content: [
          {
            type: 'text',
            text: `Found ${categories.length} categories:\n${JSON.stringify(categories, null, 2)}`
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error getting categories: ${error instanceof Error ? error.message : String(error)}`
          }
        ]
      };
    }
  } else if (name === 'create_category') {
    try {
      const config = getConfig();
      const client = new EudicClient(config);

      if (!args || !args.name) {
        throw new Error('Category name is required');
      }

      const language = (args.language as string) || 'en';
      const categoryName = args.name as string;

      const newCategory = await client.createCategory({ language, name: categoryName });

      return {
        content: [
          {
            type: 'text',
            text: `Successfully created category:\n${JSON.stringify(newCategory, null, 2)}`
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error creating category: ${error instanceof Error ? error.message : String(error)}`
          }
        ]
      };
    }
  } else if (name === 'update_category') {
    try {
      const config = getConfig();
      const client = new EudicClient(config);

      if (!args || !args.id || !args.name) {
        throw new Error('Category ID and name are required');
      }

      const language = (args.language as string) || 'en';
      const id = args.id as string;
      const categoryName = args.name as string;

      const message = await client.updateCategory({ id, language, name: categoryName });

      return {
        content: [
          {
            type: 'text',
            text: message
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error updating category: ${error instanceof Error ? error.message : String(error)}`
          }
        ]
      };
    }
  } else if (name === 'delete_category') {
    try {
      const config = getConfig();
      const client = new EudicClient(config);

      if (!args || !args.id || !args.name) {
        throw new Error('Category ID and name are required');
      }

      const language = (args.language as string) || 'en';
      const id = args.id as string;
      const categoryName = args.name as string;

      const message = await client.deleteCategory({ id, language, name: categoryName });

      return {
        content: [
          {
            type: 'text',
            text: message
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error deleting category: ${error instanceof Error ? error.message : String(error)}`
          }
        ]
      };
    }
  } else {
    throw new Error(`Unknown tool: ${name}`);
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});