// Shopping List App
class ShoppingListApp {
    constructor() {
        this.data = { lists: [] };
        this.init();
    }

    init() {
        // Load from localStorage
        this.loadFromLocalStorage();
        
        // Check for URL parameter to import shared list
        this.importFromUrl();
        
        // Render lists
        this.render();
        
        // Setup event listeners
        this.setupEventListeners();
    }

    // Generate UUID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Load data from localStorage
    loadFromLocalStorage() {
        const stored = localStorage.getItem('shoppingLists');
        if (stored) {
            try {
                this.data = JSON.parse(stored);
            } catch (e) {
                console.error('Error loading from localStorage:', e);
                this.data = { lists: [] };
            }
        }
    }

    // Save data to localStorage
    saveToLocalStorage() {
        try {
            localStorage.setItem('shoppingLists', JSON.stringify(this.data));
        } catch (e) {
            console.error('Error saving to localStorage:', e);
            this.showToast('Error saving data', 'error');
        }
    }

    // Compress and encode data for URL
    compressData(data) {
        try {
            const json = JSON.stringify(data);
            // Use base64 encoding
            const encoded = btoa(unescape(encodeURIComponent(json)));
            return encoded;
        } catch (e) {
            console.error('Error compressing data:', e);
            return null;
        }
    }

    // Decompress and decode data from URL
    decompressData(encoded) {
        try {
            const decoded = decodeURIComponent(escape(atob(encoded)));
            return JSON.parse(decoded);
        } catch (e) {
            console.error('Error decompressing data:', e);
            return null;
        }
    }

    // Import list from URL parameter
    importFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        const listParam = urlParams.get('list');
        
        if (!listParam) return;

        const importedData = this.decompressData(listParam);
        if (!importedData) {
            this.showToast('Invalid share link', 'error');
            window.history.replaceState({}, document.title, window.location.pathname);
            return;
        }

        // Clean any session/sync fields from imported data
        delete importedData.syncId;
        delete importedData.isSession;
        delete importedData.sessionCreated;

        if (importedData.id && importedData.name) {
            // Generate new local ID
            importedData.id = this.generateId();
            this.data.lists.push(importedData);
            this.saveToLocalStorage();
            window.history.replaceState({}, document.title, window.location.pathname);
            this.render();
            this.showToast('List imported successfully!', 'success');
        }
    }

    // Create new list
    createList(name = 'New List') {
        const newList = {
            id: this.generateId(),
            name: name.trim() || 'New List',
            items: []
        };
        this.data.lists.push(newList);
        this.saveToLocalStorage();
        this.render();
        this.showToast('List created!', 'success');
        
        // Focus on list name for editing
        setTimeout(() => {
            const listElement = document.querySelector(`[data-list-id="${newList.id}"]`);
            if (listElement) {
                const nameElement = listElement.querySelector('.list-name');
                this.startEditing(nameElement, newList.id, 'list');
            }
        }, 100);
    }

    // Update list name
    updateListName(listId, newName) {
        const list = this.data.lists.find(l => l.id === listId);
        if (list) {
            list.name = newName.trim() || 'Untitled List';
            this.saveToLocalStorage();
            this.render();
        }
    }

    // Delete list
    deleteList(listId) {
        if (confirm('Are you sure you want to delete this list? This cannot be undone.')) {
            this.data.lists = this.data.lists.filter(l => l.id !== listId);
            this.saveToLocalStorage();
            this.render();
            this.showToast('List deleted', 'success');
        }
    }

    // Add item to list
    addItem(listId, text) {
        if (!text.trim()) return;
        
        const list = this.data.lists.find(l => l.id === listId);
        if (list) {
            const newItem = {
                id: this.generateId(),
                text: text.trim(),
                done: false
            };
            list.items.push(newItem);
            this.saveToLocalStorage();
            this.render();
        }
    }

    // Update item text
    updateItem(listId, itemId, newText) {
        const list = this.data.lists.find(l => l.id === listId);
        if (list) {
            const item = list.items.find(i => i.id === itemId);
            if (item) {
                item.text = newText.trim() || 'Untitled Item';
                this.saveToLocalStorage();
                this.render();
            }
        }
    }

    // Toggle item done status
    toggleItem(listId, itemId) {
        const list = this.data.lists.find(l => l.id === listId);
        if (list) {
            const item = list.items.find(i => i.id === itemId);
            if (item) {
                item.done = !item.done;
                this.saveToLocalStorage();
                this.render();
            }
        }
    }

    // Delete item
    deleteItem(listId, itemId) {
        const list = this.data.lists.find(l => l.id === listId);
        if (list) {
            list.items = list.items.filter(i => i.id !== itemId);
            this.saveToLocalStorage();
            this.render();
        }
    }

    // Share list - generate URL
    shareList(listId) {
        const list = this.data.lists.find(l => l.id === listId);
        if (!list) return;

        // Create a clean copy without sync/session fields
        const shareData = {
            id: list.id,
            name: list.name,
            items: list.items
        };

        // Encode current list state
        const encoded = this.compressData(shareData);
        if (!encoded) {
            this.showToast('Error generating share link', 'error');
            return;
        }

        // Generate share URL
        const baseUrl = window.location.origin + window.location.pathname;
        const shareUrl = `${baseUrl}?list=${encodeURIComponent(encoded)}`;

        // Show modal with share options
        this.showShareModal(shareUrl);
    }

    // Show share modal
    showShareModal(url) {
        const modal = document.getElementById('share-modal');
        const urlInput = document.getElementById('share-url-input');
        const copyBtn = document.getElementById('copy-url-btn');
        
        urlInput.value = url;
        modal.classList.add('active');
        
        // Setup share links
        const encodedMessage = encodeURIComponent(`Check out my shopping list: ${url}`);
        document.getElementById('share-whatsapp').href = `https://wa.me/?text=${encodedMessage}`;
        document.getElementById('share-email').href = `mailto:?subject=Shopping List&body=${encodedMessage}`;
        document.getElementById('share-sms').href = `sms:?body=${encodedMessage}`;
        
        // Copy to clipboard
        const copyHandler = async () => {
            try {
                if (navigator.clipboard) {
                    await navigator.clipboard.writeText(url);
                } else {
                    urlInput.select();
                    document.execCommand('copy');
                }
                this.showToast('Link copied to clipboard!', 'success');
            } catch (e) {
                urlInput.select();
                document.execCommand('copy');
                this.showToast('Link copied to clipboard!', 'success');
            }
        };
        
        copyBtn.onclick = copyHandler;
    }


    // Show new list modal
    showNewListModal() {
        const modal = document.getElementById('new-list-modal');
        const input = document.getElementById('new-list-name-input');
        if (modal) {
            modal.classList.add('active');
            // Focus on input and select text
            if (input) {
                setTimeout(() => {
                    input.focus();
                    input.select();
                }, 100);
            }
        }
    }

    // Hide new list modal
    hideNewListModal() {
        const modal = document.getElementById('new-list-modal');
        const input = document.getElementById('new-list-name-input');
        if (modal) {
            modal.classList.remove('active');
        }
        if (input) {
            input.value = 'New List';
        }
    }

    // Hide modals
    hideShareModal() {
        document.getElementById('share-modal').classList.remove('active');
    }

    // Start inline editing
    startEditing(element, id, type) {
        const currentText = element.textContent.trim();
        element.contentEditable = true;
        element.classList.add('editing');
        element.focus();
        
        // Select all text
        const range = document.createRange();
        range.selectNodeContents(element);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);

        const finishEdit = () => {
            element.contentEditable = false;
            element.classList.remove('editing');
            const newText = element.textContent.trim();
            
            if (newText !== currentText && newText) {
                if (type === 'list') {
                    this.updateListName(id, newText);
                } else if (type === 'item') {
                    const [listId, itemId] = id.split('|');
                    this.updateItem(listId, itemId, newText);
                }
            } else {
                // Restore original text if empty or unchanged
                element.textContent = currentText;
            }
        };

        element.onblur = finishEdit;
        element.onkeydown = (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                finishEdit();
            } else if (e.key === 'Escape') {
                element.textContent = currentText;
                finishEdit();
            }
        };
    }

    // Render all lists
    render() {
        const container = document.getElementById('lists-container');
        const emptyState = document.getElementById('empty-state');
        
        if (this.data.lists.length === 0) {
            container.innerHTML = '';
            emptyState.classList.add('active');
            return;
        }
        
        emptyState.classList.remove('active');
        container.innerHTML = this.data.lists.map(list => this.renderList(list)).join('');
        
        // Re-attach event listeners after render
        this.attachListEventListeners();
    }

    // Render single list
    renderList(list) {
        const itemsHtml = list.items.map(item => `
            <li class="item ${item.done ? 'done' : ''}">
                <input 
                    type="checkbox" 
                    class="item-checkbox" 
                    ${item.done ? 'checked' : ''}
                    data-list-id="${list.id}"
                    data-item-id="${item.id}"
                >
                <span 
                    class="item-text"
                    data-list-id="${list.id}"
                    data-item-id="${item.id}"
                >${this.escapeHtml(item.text)}</span>
                <button 
                    class="item-delete btn btn-danger btn-sm"
                    data-list-id="${list.id}"
                    data-item-id="${item.id}"
                >Delete</button>
            </li>
        `).join('');

        return `
            <div class="list-card" data-list-id="${list.id}">
                <div class="list-header">
                    <h2 class="list-name" data-list-id="${list.id}">
                        ${this.escapeHtml(list.name)}
                    </h2>
                    <div class="list-actions">
                        <button class="btn btn-primary btn-sm share-btn" data-list-id="${list.id}">Share</button>
                        <button class="btn btn-danger btn-sm delete-list-btn" data-list-id="${list.id}">Delete</button>
                    </div>
                </div>
                <div class="add-item-container">
                    <input 
                        type="text" 
                        class="add-item-input" 
                        placeholder="Add new item..."
                        data-list-id="${list.id}"
                    >
                    <button class="btn btn-primary add-item-btn" data-list-id="${list.id}">Add</button>
                </div>
                <ul class="items-list">
                    ${itemsHtml}
                </ul>
            </div>
        `;
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Attach event listeners to rendered lists
    attachListEventListeners() {
        // List name editing (double-click)
        document.querySelectorAll('.list-name').forEach(element => {
            element.ondblclick = (e) => {
                const listId = e.target.dataset.listId;
                this.startEditing(e.target, listId, 'list');
            };
        });

        // Item text editing (double-click)
        document.querySelectorAll('.item-text').forEach(element => {
            element.ondblclick = (e) => {
                const listId = e.target.dataset.listId;
                const itemId = e.target.dataset.itemId;
                this.startEditing(e.target, `${listId}|${itemId}`, 'item');
            };
        });

        // Item checkboxes
        document.querySelectorAll('.item-checkbox').forEach(checkbox => {
            checkbox.onchange = (e) => {
                const listId = e.target.dataset.listId;
                const itemId = e.target.dataset.itemId;
                this.toggleItem(listId, itemId);
            };
        });

        // Delete item buttons
        document.querySelectorAll('.item-delete').forEach(btn => {
            btn.onclick = (e) => {
                const listId = e.target.dataset.listId;
                const itemId = e.target.dataset.itemId;
                this.deleteItem(listId, itemId);
            };
        });

        // Add item inputs
        document.querySelectorAll('.add-item-input').forEach(input => {
            input.onkeypress = (e) => {
                if (e.key === 'Enter') {
                    const listId = e.target.dataset.listId;
                    this.addItem(listId, e.target.value);
                    e.target.value = '';
                }
            };
        });

        // Add item buttons
        document.querySelectorAll('.add-item-btn').forEach(btn => {
            btn.onclick = (e) => {
                const listId = e.target.dataset.listId;
                const input = e.target.parentElement.querySelector('.add-item-input');
                this.addItem(listId, input.value);
                input.value = '';
            };
        });

        // Share buttons
        document.querySelectorAll('.share-btn').forEach(btn => {
            btn.onclick = (e) => {
                const listId = e.target.dataset.listId;
                this.shareList(listId);
            };
        });

        // Delete list buttons
        document.querySelectorAll('.delete-list-btn').forEach(btn => {
            btn.onclick = (e) => {
                const listId = e.target.dataset.listId;
                this.deleteList(listId);
            };
        });
    }

    // Setup global event listeners
    setupEventListeners() {
        // Add list button
        const addListBtn = document.getElementById('add-list-btn');
        if (addListBtn) {
            addListBtn.addEventListener('click', () => {
                this.showNewListModal();
            });
        }

        // New list modal handlers
        const newListModal = document.getElementById('new-list-modal');
        const newListInput = document.getElementById('new-list-name-input');
        const createListBtn = document.getElementById('create-list-btn');
        const cancelNewListBtn = document.getElementById('cancel-new-list-btn');
        const closeNewListModal = document.getElementById('close-new-list-modal');

        if (createListBtn) {
            createListBtn.addEventListener('click', () => {
                const name = newListInput.value.trim() || 'New List';
                this.createList(name);
                this.hideNewListModal();
            });
        }

        if (cancelNewListBtn) {
            cancelNewListBtn.addEventListener('click', () => {
                this.hideNewListModal();
            });
        }

        if (closeNewListModal) {
            closeNewListModal.addEventListener('click', () => {
                this.hideNewListModal();
            });
        }

        // Allow Enter key to create list
        if (newListInput) {
            newListInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const name = newListInput.value.trim() || 'New List';
                    this.createList(name);
                    this.hideNewListModal();
                } else if (e.key === 'Escape') {
                    this.hideNewListModal();
                }
            });
        }


        // Close share modal
        document.getElementById('close-share-modal').onclick = () => {
            this.hideShareModal();
        };

        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            const shareModal = document.getElementById('share-modal');
            const newListModal = document.getElementById('new-list-modal');
            if (e.target === shareModal) {
                this.hideShareModal();
            }
            if (e.target === newListModal) {
                this.hideNewListModal();
            }
        });
    }

    // Show toast notification
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type} show`;
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ShoppingListApp();
});

