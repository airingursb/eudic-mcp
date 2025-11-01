# Eudic MCP Server

A Model Context Protocol (MCP) server that provides comprehensive tools for managing words and categories in Eudic study lists.

## Features

### Word Management
- **save_word**: Save a single word to your Eudic study list with context and categorization
- **get_word**: Retrieve details of a specific word from your study list
- **get_words_list**: Get a paginated list of words from your study list
- **add_words_batch**: Add multiple words to a category at once
- **delete_words_batch**: Delete multiple words from a category at once

### Category Management
- **get_categories**: Retrieve all your study list categories
- **create_category**: Create a new study list category
- **update_category**: Rename an existing category
- **delete_category**: Delete a category from your study list

## Installation

### Using npx (recommended)

No installation required! Just use:

```bash
npx eudic-mcp
```

### Global installation

```bash
npm install -g eudic-mcp
```

### From source

1. Clone this repository:
```bash
git clone <repository-url>
cd eudic-mcp
```

2. Install dependencies and build:
```bash
npm install
npm run build
```

3. Link globally (optional):
```bash
npm link
```

## Configuration

The server requires your Eudic API authorization token to be set as an environment variable:

```bash
export EUDIC_AUTH_TOKEN="NIS your_token_here"
```

### Optional Configuration

You can also set these optional environment variables:

- `EUDIC_API_BASE_URL`: Base URL for Eudic API (default: `https://api.frdic.com`)
- `EUDIC_USER_AGENT`: User-Agent header for API requests (default: `Mozilla/5.0`)

### Example .env file

```bash
# Copy .env.example to .env and fill in your values
cp .env.example .env
```

## Usage

### Running the Server

Using npx:
```bash
EUDIC_AUTH_TOKEN="NIS your_token_here" npx eudic-mcp
```

Or if globally installed:
```bash
eudic-mcp
```

Or if installed from source:
```bash
npm run dev
```

### MCP Client Configuration

Add this to your MCP client configuration (e.g., Claude Desktop):

#### Using npx:
```json
{
  "mcpServers": {
    "eudic": {
      "command": "npx",
      "args": ["-y", "eudic-mcp"],
      "env": {
        "EUDIC_AUTH_TOKEN": "NIS your_token_here"
      }
    }
  }
}
```

#### Using global installation:
```json
{
  "mcpServers": {
    "eudic": {
      "command": "eudic-mcp",
      "env": {
        "EUDIC_AUTH_TOKEN": "NIS your_token_here"
      }
    }
  }
}
```

### Available Tools

#### Word Management Tools

##### save_word

Save a single word to your Eudic study list.

**Parameters:**
- `word` (required): The word to save
- `language` (optional): Language of the word (default: "en")
- `star` (optional): Star rating for the word 1-5 (default: 2)
- `context_line` (optional): Context sentence containing the word
- `category_ids` (optional): List of category IDs for organizing the word (default: [0])

**Example:**
```json
{
  "word": "hello",
  "language": "en",
  "star": 3,
  "context_line": "Hello, how are you today?",
  "category_ids": [0, 1]
}
```

##### get_word

Get detailed information about a specific word from your study list.

**Parameters:**
- `word` (required): The word to look up
- `language` (optional): Language of the word (default: "en")

**Example:**
```json
{
  "word": "hello",
  "language": "en"
}
```

**Returns:** Word details including pronunciation, definition, star rating, context, and categories.

##### get_words_list

Retrieve a paginated list of words from your Eudic study list.

**Parameters:**
- `language` (optional): Language of the words to retrieve (default: "en")
- `category_id` (optional): Category ID to filter words (default: 0)
- `page` (optional): Page number for pagination (default: 1)
- `page_size` (optional): Number of words per page, max 100 (default: 20)

**Example:**
```json
{
  "language": "en",
  "category_id": 0,
  "page": 1,
  "page_size": 20
}
```

**Returns:** An array of word strings from your study list.

##### add_words_batch

Add multiple words to a category at once. Duplicate words will not be added.

**Parameters:**
- `words` (required): Array of words to add
- `language` (optional): Language of the words (default: "en")
- `category_id` (optional): Category ID to add words to (default: "0")

**Example:**
```json
{
  "words": ["programming", "algorithm", "database"],
  "language": "en",
  "category_id": "0"
}
```

##### delete_words_batch

Delete multiple words from a category at once.

**Parameters:**
- `words` (required): Array of words to delete
- `language` (optional): Language of the words (default: "en")
- `category_id` (optional): Category ID to delete words from (default: "0")

**Example:**
```json
{
  "words": ["test1", "test2"],
  "language": "en",
  "category_id": "0"
}
```

#### Category Management Tools

##### get_categories

Retrieve all your study list categories.

**Parameters:**
- `language` (optional): Language of the categories (default: "en")

**Example:**
```json
{
  "language": "en"
}
```

**Returns:** Array of category objects with id, language, and name.

##### create_category

Create a new study list category.

**Parameters:**
- `name` (required): Name of the new category
- `language` (optional): Language for the category (default: "en")

**Example:**
```json
{
  "name": "Technical Terms",
  "language": "en"
}
```

**Returns:** The newly created category object with its ID.

##### update_category

Rename an existing category.

**Parameters:**
- `id` (required): Category ID to rename
- `name` (required): New name for the category
- `language` (optional): Language of the category (default: "en")

**Example:**
```json
{
  "id": "132303016416635230",
  "name": "Advanced Vocabulary",
  "language": "en"
}
```

##### delete_category

Delete a study list category.

**Parameters:**
- `id` (required): Category ID to delete
- `name` (required): Name of the category to delete
- `language` (optional): Language of the category (default: "en")

**Example:**
```json
{
  "id": "132303016416635230",
  "name": "Old Category",
  "language": "en"
}
```

## Getting Your Authorization Token

1. Log in to your Eudic account
2. Navigate to API settings or developer section
3. Generate an API token
4. The token format should be: `NIS your_actual_token`

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build
```

## License

MIT License - see LICENSE file for details.