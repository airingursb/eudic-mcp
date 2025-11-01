# How to Connect Eudic MCP Server to Claude Code

## Step 1: Locate Claude Code Configuration

Claude Code stores its MCP server configuration in a JSON file. The location depends on your operating system:

- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Linux**: `~/.config/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

## Step 2: Edit the Configuration File

Open the configuration file and add your Eudic MCP server. If the file doesn't exist, create it.

### Configuration Template

```json
{
  "mcpServers": {
    "eudic": {
      "command": "node",
      "args": ["/Users/junjie/Desktop/projects/Agent/mcp/eudic-mcp/dist/index.js"],
      "env": {
        "EUDIC_AUTH_TOKEN": "NIS your_token_here"
      }
    }
  }
}
```

### Important Notes:

1. **Replace the path**: Change `/Users/junjie/Desktop/projects/Agent/mcp/eudic-mcp/dist/index.js` to the actual absolute path to your `dist/index.js` file

2. **Replace the token**: Change `NIS your_token_here` to your actual Eudic API token

3. **If you already have other MCP servers configured**, just add the "eudic" entry to your existing "mcpServers" object:

```json
{
  "mcpServers": {
    "existing-server": {
      "command": "...",
      "args": ["..."]
    },
    "eudic": {
      "command": "node",
      "args": ["/Users/junjie/Desktop/projects/Agent/mcp/eudic-mcp/dist/index.js"],
      "env": {
        "EUDIC_AUTH_TOKEN": "NIS your_token_here"
      }
    }
  }
}
```

## Step 3: Restart Claude Code

After editing the configuration:

1. Save the file
2. Completely quit Claude Code (not just close the window)
3. Restart Claude Code

## Step 4: Verify the Connection

Once Claude Code restarts, the MCP server should be automatically connected. You can verify by:

1. Asking Claude Code: "What MCP tools do you have available?"
2. Claude should list the Eudic tools:
   - save_word
   - get_word
   - get_words_list
   - add_words_batch
   - delete_words_batch
   - get_categories
   - create_category
   - update_category
   - delete_category

## Step 5: Test It!

Try asking Claude Code to:
- "Show me all my Eudic word categories"
- "Add the word 'algorithm' to my Eudic study list"
- "Create a new category called 'Programming Terms'"

## Troubleshooting

### MCP Server Not Connecting

1. **Check the path**: Make sure the path to `dist/index.js` is correct and absolute
2. **Check the build**: Run `npm run build` to ensure the project is compiled
3. **Check the token**: Verify your `EUDIC_AUTH_TOKEN` is correct
4. **Check logs**: Look at Claude Code's developer console for errors

### View MCP Server Logs

If you need to debug:
1. Run the server manually: `EUDIC_AUTH_TOKEN="NIS token" node dist/index.js`
2. Check for any error messages

### Alternative: Use npx

If running from the local directory doesn't work, you can publish to npm or use npx:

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

But this requires publishing to npm first.

## Quick Setup Script

Here's a quick script to help you set up the configuration on macOS:

```bash
#!/bin/bash

# Configuration path for macOS
CONFIG_DIR="$HOME/Library/Application Support/Claude"
CONFIG_FILE="$CONFIG_DIR/claude_desktop_config.json"

# Create directory if it doesn't exist
mkdir -p "$CONFIG_DIR"

# Get the current project path
PROJECT_PATH="/Users/junjie/Desktop/projects/Agent/mcp/eudic-mcp"

# Ask for auth token
echo "Enter your Eudic Auth Token (NIS ...):"
read AUTH_TOKEN

# Create configuration
cat > "$CONFIG_FILE" << EOF
{
  "mcpServers": {
    "eudic": {
      "command": "node",
      "args": ["$PROJECT_PATH/dist/index.js"],
      "env": {
        "EUDIC_AUTH_TOKEN": "$AUTH_TOKEN"
      }
    }
  }
}
EOF

echo "✅ Configuration created at: $CONFIG_FILE"
echo "✅ Please restart Claude Code to apply changes"
```

Save this as `setup-claude-code.sh`, make it executable (`chmod +x setup-claude-code.sh`), and run it.
