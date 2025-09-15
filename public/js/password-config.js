// Import common functions if needed
// const { elements, initialPasswordConfig, isSaving, isLoading, showMessage } = require('./common.js');

// --- Password configuration functions ---
async function loadPasswordConfig() {
    isLoading = true;
    const view = elements.globalAppView;
    view.innerHTML = '<div class="loading-state" style="text-align:center; padding: 2rem;"><div class="loading"></div>Loading configuration...</div>';

    try {
      const res = await fetch('/api/password-config', {
        headers: { 'X-CSRF-Token': window.CSRF_TOKEN,'Content-Type': 'application/json' }
      });
      
      if (res.ok) {
        const config = await res.json();
        initialPasswordConfig = config; // Store initial config
        view.innerHTML = renderPasswordConfigForm(config);
        attachPasswordConfigListeners();
      } else {
        view.innerHTML = '<p class="error-message">Failed to load password configuration. Please try again.</p>';
      }
    } catch (error) {
      view.innerHTML = '<p class="error-message">Error loading configuration. Check your connection.</p>';
      console.error('Error loading password configuration:', error);
    } finally {
      isLoading = false;
    }
}
  
function renderPasswordConfigForm(config) {
    const { min_length = 8, require_alpha = true, require_numeric = true, require_special = true, min_alpha = 1, min_numeric = 1, min_special = 1 } = config || {};
    return `
      <h1>Password Policy</h1>
      <p>Configure password validation requirements for all users.</p>
      <div class="config-form">
        <div class="form-row">
          <div class="form-field">
            <label>Requirements</label>
            <div class="checkbox-group">
              <label for="requireAlpha">
                <input type="checkbox" id="requireAlpha" name="requireAlpha" ${require_alpha ? 'checked' : ''} />
                Require letters -   
              </label>
              <label for="minAlpha">Minimum Letters Required :   </label>
              <input type="number" id="minAlpha" name="minAlpha" min="0" max="99" value="${min_alpha}" />
            </div>
            <div class="checkbox-group">
              <label for="requireNumeric">
                <input type="checkbox" id="requireNumeric" name="requireNumeric" ${require_numeric ? 'checked' : ''} />
                Require numbers -   
              </label>
              <label for="minNumeric">Minimum Numbers Required :   </label>
              <input type="number" id="minNumeric" name="minNumeric" min="0" max="99" value="${min_numeric}" />
            </div>
            <div class="checkbox-group">
              <label for="requireSpecial">
                <input type="checkbox" id="requireSpecial" name="requireSpecial" ${require_special ? 'checked' : ''} />
                Require special characters -   
              </label>
              <label for="minSpecial">Minimum Special Characters Required :   </label>
              <input type="number" id="minSpecial" name="minSpecial" min="0" max="99" value="${min_special}" />
            </div>
            <div class="checkbox-group">
              <label for="minLength">
                Minimum Password Length
              </label>
              <input type="number" id="minLength" name="minLength" min="1" max="50" value="${min_length}" />
            </div>
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 1rem; width: 25%;">
            <button id="generatePassword" class="save-btn">Generate Password</button>
            <div id="generatedPasswordDisplay" class="password-display"></div>
        </div>

        <div class="button-group">
          <button id="savePasswordConfig" class="save-btn" disabled>Save</button>
          <button id="resetPasswordConfig" class="save-btn" disabled>Reset</button>
        </div>
      </div>
    `;
}

function attachPasswordConfigListeners() {
  elements.savePasswordConfigBtn = document.getElementById('savePasswordConfig');
  elements.resetPasswordConfigBtn = document.getElementById('resetPasswordConfig');
  elements.generatePasswordBtn = document.getElementById('generatePassword');
  elements.generatedPasswordDisplay = document.getElementById('generatedPasswordDisplay');
  
  const formFields = document.querySelectorAll('#globalAppView .config-form input');

  // Add event listener for any input change
  formFields.forEach(field => {
    field.addEventListener('input', checkChanges);
    field.addEventListener('change', checkChanges);
  });

  // Add click listeners for buttons
  if (elements.savePasswordConfigBtn) {
    elements.savePasswordConfigBtn.addEventListener('click', savePasswordConfig);
  }
  if (elements.resetPasswordConfigBtn) {
    elements.resetPasswordConfigBtn.addEventListener('click', resetPasswordConfig);
  }
  if (elements.generatePasswordBtn) {
    elements.generatePasswordBtn.addEventListener('click', () => {
      const generatedPassword = generatePasswordFromConfig();
      if (elements.generatedPasswordDisplay) {
        elements.generatedPasswordDisplay.textContent = generatedPassword;
        showMessage('Password generated!', 'success');
      }
    });
  }
}

// Check if any value has changed from the initial state
function checkChanges() {
  if (!initialPasswordConfig) return;

  const currentConfig = {
    min_length: parseInt(document.getElementById('minLength').value),
    require_alpha: document.getElementById('requireAlpha').checked,
    require_numeric: document.getElementById('requireNumeric').checked,
    require_special: document.getElementById('requireSpecial').checked,
    min_alpha: parseInt(document.getElementById('minAlpha').value),
    min_numeric: parseInt(document.getElementById('minNumeric').value),
    min_special: parseInt(document.getElementById('minSpecial').value)
  };

  const hasChanged = 
    currentConfig.min_length !== initialPasswordConfig.min_length ||
    currentConfig.require_alpha !== initialPasswordConfig.require_alpha ||
    currentConfig.require_numeric !== initialPasswordConfig.require_numeric ||
    currentConfig.require_special !== initialPasswordConfig.require_special ||
    currentConfig.min_alpha !== initialPasswordConfig.min_alpha ||
    currentConfig.min_numeric !== initialPasswordConfig.min_numeric ||
    currentConfig.min_special !== initialPasswordConfig.min_special;

  elements.savePasswordConfigBtn.disabled = !hasChanged;
  elements.resetPasswordConfigBtn.disabled = !hasChanged;
  elements.generatePasswordBtn.disabled = hasChanged;
}

// Reset password settings to their initial values
function resetPasswordConfig() {
  if (initialPasswordConfig) {
    document.getElementById('minLength').value = initialPasswordConfig.min_length;
    document.getElementById('requireAlpha').checked = initialPasswordConfig.require_alpha;
    document.getElementById('requireNumeric').checked = initialPasswordConfig.require_numeric;
    document.getElementById('requireSpecial').checked = initialPasswordConfig.require_special;
    document.getElementById('minAlpha').value = initialPasswordConfig.min_alpha;
    document.getElementById('minNumeric').value = initialPasswordConfig.min_numeric;
    document.getElementById('minSpecial').value = initialPasswordConfig.min_special;
    
    // After resetting, disable the buttons again
    checkChanges();
    showMessage('Password settings have been reset.', 'info');
  }
}

function generatePasswordFromConfig() {
  const config = {
      min_length: parseInt(document.getElementById('minLength').value),
      require_alpha: document.getElementById('requireAlpha').checked,
      require_numeric: document.getElementById('requireNumeric').checked,
      require_special: document.getElementById('requireSpecial').checked,
      min_alpha: parseInt(document.getElementById('minAlpha').value),
      min_numeric: parseInt(document.getElementById('minNumeric').value),
      min_special: parseInt(document.getElementById('minSpecial').value)
  };

  const letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  const specials = '!@#$%^&*()_+-=[]{};:,.?';

  let password = '';
  let charSet = '';
  let remainingLength = config.min_length;

  // Ensure minimum required characters are met first
  if (config.require_alpha) {
      charSet += letters;
      for (let i = 0; i < config.min_alpha; i++) {
          password += letters[Math.floor(Math.random() * letters.length)];
          remainingLength--;
      }
  }
  if (config.require_numeric) {
      charSet += numbers;
      for (let i = 0; i < config.min_numeric; i++) {
          password += numbers[Math.floor(Math.random() * numbers.length)];
          remainingLength--;
      }
  }
  if (config.require_special) {
      charSet += specials;
      for (let i = 0; i < config.min_special; i++) {
          password += specials[Math.floor(Math.random() * specials.length)];
          remainingLength--;
      }
  }

  // Fill the rest of the password length with a mix of all required character sets
  if (charSet.length === 0) {
      // If no requirements are set, just use letters and numbers
      charSet = letters + numbers;
  }

  for (let i = 0; i < remainingLength; i++) {
      password += charSet[Math.floor(Math.random() * charSet.length)];
  }

  // Shuffle the password to ensure randomness
  const passwordArray = password.split('');
  for (let i = passwordArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [passwordArray[i], passwordArray[j]] = [passwordArray[j], passwordArray[i]];
  }

  return passwordArray.join('');
}

async function savePasswordConfig() {
    if (isSaving) return;
    isSaving = true;
    const saveBtn = elements.savePasswordConfigBtn;
    const originalText = saveBtn.innerHTML;
    saveBtn.innerHTML = '<div class="loading"></div>Saving...';
    saveBtn.disabled = true;
    elements.resetPasswordConfigBtn.disabled = true;

    const config = {
        min_length: parseInt(document.getElementById('minLength').value),
        require_alpha: document.getElementById('requireAlpha').checked,
        require_numeric: document.getElementById('requireNumeric').checked,
        require_special: document.getElementById('requireSpecial').checked,
        min_alpha: parseInt(document.getElementById('minAlpha').value),
        min_numeric: parseInt(document.getElementById('minNumeric').value),
        min_special: parseInt(document.getElementById('minSpecial').value)
    };

    try {
        const res = await fetch('/api/password-config', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-Token': window.CSRF_TOKEN
            },
            body: JSON.stringify(config)
        });
        
        if (res.ok) {
            // Update the initial state after a successful save
            initialPasswordConfig = config;
            checkChanges();
            showMessage('Password configuration saved successfully!', 'success');
        } else {
            throw new Error('Failed to save configuration.');
        }
    } catch (error) {
        showMessage(error.message || 'Error saving configuration. Please try again.', 'error');
        console.error('Error saving password configuration:', error);
    } finally {
        isSaving = false;
        saveBtn.innerHTML = originalText;
        checkChanges();
    }
}

// Export for use in other modules if needed
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    loadPasswordConfig,
    renderPasswordConfigForm,
    attachPasswordConfigListeners,
    checkChanges,
    resetPasswordConfig,
    generatePasswordFromConfig,
    savePasswordConfig
  };
}