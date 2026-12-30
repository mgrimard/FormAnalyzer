# Microsoft Form Analyzer

A Chrome extension that extracts Microsoft Forms question metadata and automatically generates Power Automate expressions for seamless form response handling.

## Features

- **Quick Form Analysis**: One-click extraction of all form questions and metadata
- **Power Automate Integration**: Auto-generated expressions for use in Power Automate flows
- **Question Metadata**: Complete question details including:
  - Question type (text, choice, rating, date, file upload)
  - Required/optional indicators
  - Question IDs for Power Automate references
  - Input format details (single-line, multiline, number, etc.)
  - Multiple choice options
  - Branching logic visualization
- **Copy-to-Clipboard**: One-click copy of Power Automate expressions
- **Multiple Choice Support**: Handles single-choice, multiple-choice, and other question types

## 🚀 Installation

### For Private Deployment

1. **Clone or download this repository**
   ```bash
   git clone https://github.com/mgrimard/FormAnalyzer.git
   cd FormAnalyzer
   ```

2. **Open Chrome Extensions page**
   - Go to `chrome://extensions/`
   - Enable **Developer mode** (toggle in top-right corner)

3. **Load the extension**
   - Click **Load unpacked**
   - Select the `FormAnalyzer` folder
   - The extension will appear in your Chrome toolbar

4. **Verify installation**
   - You should see the "Forms Analyzer" icon in your Chrome toolbar
   - Icon appears when you're on a Microsoft Forms page

### For Enterprise Distribution

For deploying to multiple users, you can:
- Use **Chrome Enterprise** admin console to deploy via organization policies
- Create a `.crx` file using Chrome's built-in tools
- Distribute via your organization's app distribution platform

## 📖 Usage

### Basic Workflow

1. **Open a Microsoft Form** in Chrome
   - Navigate to any form at `forms.office.com` or embedded forms
   - Ensure you're logged in to Microsoft 365

2. **Click the Forms Analyzer icon** in your Chrome toolbar
   - The extension analyzes the form
   - A new tab opens showing all form questions and metadata

3. **Review the results**
   - Each question is displayed with full metadata
   - See question types, required status, choices, and branching logic

4. **Copy Power Automate expressions**
   - Click the **Copy** button next to any question
   - The expression is copied to your clipboard
   - Paste directly into Power Automate

### Understanding the Output

#### Question Card Fields

- **Question Title** (e.g., "1. What is your name?")
- **Type Badge** (Text, Choice, Rating, Date, File upload)
- **Required Badge** (if applicable)
- **Question ID** - Use this in Power Automate expressions
- **Input Format** - Describes the input type (e.g., "Number", "Multiline text")
- **Choices** - Lists all available options (for choice questions)
- **Branching** - Shows conditional logic and next question targets
- **Power Automate Expression** - Ready-to-use expression for your flow

#### Power Automate Expression Format

For single-answer questions:
```
body('Get_response_details')?['<question-id>']
```

For multiple-answer questions:
```
join(body('Get_response_details')?['<question-id>'], ', ')
```

### Example: Using in Power Automate

1. In your Power Automate flow, use **Get response details** action
2. Copy a question's Power Automate expression from the analyzer
3. Paste it into a Power Automate action
4. The expression will return the user's response to that question

## 🔧 Technical Details

### How It Works

1. **Detection**: When you click the extension icon, it searches recent network traffic for the Microsoft Forms API endpoint
2. **Data Retrieval**: Fetches form metadata using the OData API with your current authentication
3. **Storage**: Temporarily stores form data in Chrome's local storage
4. **Analysis**: Parses question structure, choices, and branching logic
5. **Display**: Renders a formatted view with Power Automate expressions

### Security & Privacy

- No data collection - Form data is stored only in your browser's local storage
- Local processing - All analysis happens on your machine
- Authentication-aware - Uses your existing Microsoft 365 session
- Minimal permissions - Only requests access to Microsoft Forms URLs
- No external calls - Does not send data to external servers

### Browser Compatibility

- **Chrome**: 90+
- **Edge**: 90+ (Chromium-based)
- Other Chromium browsers (Brave, Vivaldi, etc.)

## ⚠️ Known Limitations

- Works with forms at `forms.office.com` and embedded Microsoft Forms
- Requires active Microsoft 365 authentication
- Form API endpoint detection relies on network traffic analysis (may fail if network is throttled or if Microsoft changes API paths)
- Cannot analyze forms you don't have view permission for

## 🐛 Troubleshooting

### "Open a Microsoft Forms page first" error

**Problem**: You clicked the extension icon but got an error message.

**Solution**:
1. Make sure you're on a Microsoft Forms page (`forms.office.com`)
2. The form page must be fully loaded
3. You must be logged in to Microsoft 365
4. Try refreshing the page and clicking the icon again

### No form data appears

**Problem**: The analyzer opened but shows "No form data found."

**Solution**:
1. Clear Chrome's cache for this extension: `Settings > Privacy > Clear browsing data > Cookies and other site data`
2. Reload the form page
3. Try the analyzer again

### Power Automate expression not working

**Problem**: The copied expression doesn't return form responses.

**Solution**:
1. Verify you're using the **Get response details** action in Power Automate
2. Check that the question ID in the expression matches the form
3. Ensure the form response exists and contains data for that question

## 📝 Permissions

This extension requests the following permissions:

| Permission | Used For |
|-----------|----------|
| `activeTab` | Access the current browser tab (the Microsoft Forms page) |
| `scripting` | Inject code to find the forms API endpoint from network traffic |
| `storage` | Store form data temporarily in browser local storage |
| `https://forms.cloud.microsoft/*` | Host permission to analyze forms on Microsoft Forms domains |

## 🤝 Support

For issues, feature requests, or questions:
- Open an issue on the GitHub repository
- Contact: micheal@michealgrimard.dev

## 📄 License

MIT License - See [LICENSE](LICENSE) file for details

Copyright © 2026 mgrimard

## 🔄 Version History

### v1.0.0 (Current)
- Initial release
- Form question extraction
- Power Automate expression generation
- Branching logic visualization
- Copy-to-clipboard functionality

---

**Ready to analyze your forms?** 🎯 Install the extension and start extracting form metadata for Power Automate!
