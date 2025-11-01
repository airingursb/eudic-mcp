#!/bin/bash

echo "🔧 Eudic MCP Server - Claude Code Setup Script"
echo "==============================================="
echo ""

# Configuration path for macOS
CONFIG_DIR="$HOME/Library/Application Support/Claude"
CONFIG_FILE="$CONFIG_DIR/claude_desktop_config.json"

# Get the current project path
PROJECT_PATH="$(cd "$(dirname "$0")" && pwd)"

echo "Project path: $PROJECT_PATH"
echo ""

# Check if config file already exists
if [ -f "$CONFIG_FILE" ]; then
  echo "⚠️  Configuration file already exists at: $CONFIG_FILE"
  echo "❓ Do you want to:"
  echo "   1) Backup and replace the config"
  echo "   2) Show instructions to manually add Eudic MCP server"
  echo "   3) Cancel"
  echo ""
  read -p "Enter choice (1-3): " choice

  case $choice in
    1)
      # Backup existing config
      cp "$CONFIG_FILE" "$CONFIG_FILE.backup.$(date +%s)"
      echo "✅ Backed up existing config"
      ;;
    2)
      echo ""
      echo "📝 Add this to your existing mcpServers configuration:"
      echo ""
      echo '    "eudic": {'
      echo '      "command": "node",'
      echo "      \"args\": [\"$PROJECT_PATH/dist/index.js\"],"
      echo '      "env": {'
      echo '        "EUDIC_AUTH_TOKEN": "NIS your_token_here"'
      echo '      }'
      echo '    }'
      echo ""
      echo "Don't forget to replace 'NIS your_token_here' with your actual token!"
      exit 0
      ;;
    3)
      echo "Cancelled."
      exit 0
      ;;
    *)
      echo "Invalid choice. Cancelled."
      exit 1
      ;;
  esac
else
  # Create directory if it doesn't exist
  mkdir -p "$CONFIG_DIR"
fi

# Ask for auth token
echo ""
echo "🔑 Enter your Eudic Auth Token"
echo "   (Format: NIS your_token_here)"
echo ""
read -p "Auth Token: " AUTH_TOKEN

if [ -z "$AUTH_TOKEN" ]; then
  echo "❌ Auth token cannot be empty"
  exit 1
fi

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

echo ""
echo "✅ Configuration created successfully!"
echo ""
echo "📍 Config file location: $CONFIG_FILE"
echo "📍 MCP server path: $PROJECT_PATH/dist/index.js"
echo ""
echo "🔄 Next steps:"
echo "   1. Make sure the project is built: npm run build"
echo "   2. Restart Claude Code completely"
echo "   3. Ask Claude: 'What MCP tools do you have?'"
echo ""
echo "✨ You should see 9 Eudic tools available!"
