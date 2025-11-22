# Shopping List App

A simple, elegant shopping list application built with vanilla JavaScript, HTML, and CSS. Create multiple shopping lists, add items, mark them as complete, and share lists with others - all without requiring any login or external database.

## Features

- **Multiple Lists**: Create and manage multiple shopping lists
- **Inline Editing**: Double-click list names or items to edit them directly
- **Mark as Done**: Check off items to mark them as complete (with strikethrough)
- **Local Storage**: All data is stored locally on your device - no cloud storage required
- **Share Lists**: Generate shareable links for your lists
- **Sync Lists**: Share updated versions of lists back and forth with others
- **No Login Required**: Simple, privacy-focused - no accounts needed

## How to Use

### Creating a List
1. Click the "New List" button
2. Enter a name for your list (or use the default "New List")
3. The list will appear with an empty state ready for items

### Adding Items
1. Type an item name in the "Add new item..." input field
2. Press Enter or click the "Add" button
3. Items will appear in the list

### Editing Lists and Items
- **Double-click** any list name or item text to edit it inline
- Press **Enter** to save changes
- Press **Escape** to cancel editing
- Click outside the editing field to save

### Marking Items as Done
- Click the checkbox next to any item to mark it as complete
- Completed items will show with a strikethrough
- Click again to unmark

### Sharing a List
1. Click the "Share" button on any list
2. A modal will open with a shareable link
3. Click "Copy" to copy the link to your clipboard
4. Use the WhatsApp, Email, or Text buttons to share via those methods
5. When someone opens the link, the list will automatically load into their app

### Syncing Lists
1. Click the "Sync" button on any list
2. Choose one of two options:
   - **Share this list**: Generate a link to share with others
   - **Import from link**: Paste a shared link to import or merge with an existing list
3. When importing, choose:
   - **Merge with existing list**: Updates existing items and adds new ones
   - **Replace entire list**: Replaces the current list completely

### Deleting Lists and Items
- Click the "Delete" button on a list to remove the entire list (with confirmation)
- Hover over an item to see its delete button
- Click delete to remove an item from a list

## Technical Details

### Data Storage
- All data is stored in the browser's `localStorage`
- No external databases or servers required
- Data persists even after closing the browser

### Sharing Mechanism
- Lists are compressed and encoded in the URL using base64 encoding
- When someone opens a shared link, the data automatically imports into their local storage
- No server-side storage is used

### Browser Compatibility
- Works on all modern browsers (Chrome, Firefox, Safari, Edge)
- Responsive design works on desktop and mobile devices
- Uses modern JavaScript features (ES6+)

## File Structure

```
vibeList/
├── index.html          # Main HTML structure
├── styles.css          # All styling and responsive design
├── app.js              # Main application logic
└── README.md           # This file
```

## Privacy

- All data stays on your device
- No tracking or analytics
- No external services required
- Shared links contain only the list data (encoded in the URL)

## Future Enhancements

Possible future additions:
- Export/import lists as JSON files
- Dark mode
- List categories/tags
- Search functionality
- Sort options

## License

This is a free, open-source application for personal use.

