# Microsoft Form Analyzer

A browser extension that extracts Microsoft Forms question metadata and generates Power Automate expressions.

## Features

- **Form analysis**: Extracts form questions and metadata
- **Power Automate expressions**: Generates expressions for use in flows
- **Question metadata**: Displays available details including:
  - Question type (text, choice, rating, date, file upload)
  - Required/optional indicators
  - Question IDs for Power Automate references
  - Input format details (single-line, multiline, number, etc.)
  - Multiple choice options
  - Branching logic visualization
- **Copy to clipboard**: Copies Power Automate expressions

## Installation

Session storage requires Chrome 102 or later, or a Chromium-based browser with equivalent support.

### For Private Deployment

1. Download `FormAnalyzer.zip` from [GitHub Releases](https://github.com/mgrimard/FormAnalyzer/releases) and extract it to a folder you will keep. For a private repository, you need access to download the release.
2. Open `edge://extensions` in Edge or `chrome://extensions` in Chrome, then enable **Developer mode**.
3. Select **Load unpacked** and choose the extracted folder containing `manifest.json`.
4. Open the browser's Extensions menu and select or pin Forms Analyzer.

Alternatively, clone the repository and load the repository folder unpacked. To update an unpacked installation, replace its files with the new release and select **Reload** on the extensions page.

### Creating a GitHub Release Package

After merging the release workflow and the desired extension changes, push a new version tag matching the manifest version to create a GitHub Release with a `FormAnalyzer.zip` asset:

```bash
git tag v1.0.1
git push origin v1.0.1
```

Use a new tag for each release.

## Usage

### Basic Workflow

1. **Open a Microsoft Form** in Chrome
   - Navigate to any form at `forms.office.com` or embedded forms
   - Ensure you're logged in to Microsoft 365

2. **Click the Forms Analyzer icon** in your Chrome toolbar
   - The extension analyzes the form
   - A new tab opens showing the extracted questions and metadata

3. **Review the results**
   - Each question is displayed with available metadata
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
- **Power Automate Expression** - Expression for use in a flow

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

## Technical Details

### How It Works

1. **Detection**: When you click the extension icon, it searches recent network traffic for the Microsoft Forms API endpoint
2. **Data Retrieval**: Fetches form metadata using the OData API with your current authentication
3. **Storage**: Stores form data in the extension's session storage
4. **Analysis**: Parses question structure, choices, and branching logic
5. **Display**: Renders a formatted view with Power Automate expressions

### Security & Privacy

- Form data is stored in memory and processed locally. Session storage is cleared when the browser restarts or the extension is disabled, reloaded, or updated.
- Data saved by older versions in extension local storage is not automatically removed.
- The extension fetches form metadata from Microsoft using the current authenticated session.

## Troubleshooting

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
1. Reload the form page.
2. Click the extension icon again to analyze the form. Session data is cleared when the browser restarts or the extension is reloaded.

### Power Automate expression not working

**Problem**: The copied expression doesn't return form responses.

**Solution**:
1. Verify you're using the **Get response details** action in Power Automate
2. Check that the question ID in the expression matches the form
3. Ensure the form response exists and contains data for that question

## Tests

With Node.js 20 or later installed, run the automated tests from the project directory:

```bash
node --test tests/*.test.js
```

The tests use mocked browser APIs; they do not replace testing the extension in Edge with a Microsoft Form.
GitHub Actions also runs them on pull requests.

## Permissions

This extension requests the following permissions:

| Permission | Used For |
|-----------|----------|
| `activeTab` | Access the current browser tab (the Microsoft Forms page) |
| `scripting` | Inject code to find the forms API endpoint from network traffic |
| `storage` | Store form data in extension session storage |
| `https://forms.cloud.microsoft/*` | Host permission to analyze forms on Microsoft Forms domains |

## Support

Contact: micheal@michealgrimard.dev

## License

MIT License - See [LICENSE](LICENSE) file for details

Copyright © 2026 mgrimard

## Version History

### v1.0.1
- Restore the support contact in the README.

### v1.0.0
- Extract form questions, display branching, and generate Power Automate expressions.
- Store analysis data in session storage and report HTTP request errors.
- Use a PNG extension icon and add a workflow to package GitHub Releases.
- Run automated tests on pull requests.
