/**
 * XAI Chatbot JavaScript
 * Handles user interactions and displays explainable AI responses
 */

let isLoading = false;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    console.log('🤖 XAI Chatbot initialized');
    checkAPIHealth();
    focusInput();
});

/**
 * Check API health and update status
 */
async function checkAPIHealth() {
    try {
        const response = await fetch('/api/health');
        const data = await response.json();
        
        const statusElement = document.querySelector('.status-indicator .badge');
        if (data.api_key_configured) {
            statusElement.className = 'badge bg-success';
            statusElement.innerHTML = '<i class="fas fa-circle pulse"></i> Ready';
        } else {
            statusElement.className = 'badge bg-warning';
            statusElement.innerHTML = '<i class="fas fa-exclamation-triangle"></i> API Key Missing';
        }
    } catch (error) {
        console.error('Health check failed:', error);
        const statusElement = document.querySelector('.status-indicator .badge');
        statusElement.className = 'badge bg-danger';
        statusElement.innerHTML = '<i class="fas fa-times"></i> Error';
    }
}

/**
 * Focus on input field
 */
function focusInput() {
    const input = document.getElementById('message-input');
    if (input) {
        input.focus();
    }
}

/**
 * Handle Enter key press in input field
 */
function handleKeyPress(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

/**
 * Send user message
 */
async function sendMessage() {
    if (isLoading) return;
    
    const input = document.getElementById('message-input');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Clear input
    input.value = '';
    
    // Add user message to chat
    addUserMessage(message);
    
    // Show loading
    showLoading();
    
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message: message })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            addBotResponse(data);
        } else {
            addErrorMessage(data.error || 'Something went wrong');
        }
    } catch (error) {
        console.error('Error sending message:', error);
        addErrorMessage('Failed to connect to the chatbot. Please try again.');
    } finally {
        hideLoading();
        focusInput();
    }
}

/**
 * Add user message to chat
 */
function addUserMessage(message) {
    const messagesContainer = document.getElementById('chat-messages');
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user-message';
    
    messageDiv.innerHTML = `
        <div class="message-content">
            <div class="avatar">
                <i class="fas fa-user"></i>
            </div>
            <div class="content">
                <p>${escapeHtml(message)}</p>
            </div>
        </div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    scrollToBottom();
}

/**
 * Add bot response with XAI explanations
 */
function addBotResponse(data) {
    const messagesContainer = document.getElementById('chat-messages');
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message';
    
    // Build XAI response HTML
    let responseHTML = `
        <div class="message-content">
            <div class="avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="content">
                <div class="main-answer">
                    <p><strong>Answer:</strong> ${escapeHtml(data.answer)}</p>
                </div>
                
                <div class="xai-response">
                    ${createConfidenceBadge(data.confidence_score)}
                    ${createReasoningChain(data.reasoning_chain)}
                    ${createSourcesSection(data.sources)}
                    ${createAlternativesSection(data.alternatives)}
                    ${createUncertaintySection(data.uncertainty_factors)}
                </div>
                
                <div class="timestamp text-muted small mt-3">
                    <i class="fas fa-clock"></i> ${formatTimestamp(data.timestamp)}
                </div>
            </div>
        </div>
    `;
    
    messageDiv.innerHTML = responseHTML;
    messagesContainer.appendChild(messageDiv);
    scrollToBottom();
}

/**
 * Create confidence badge
 */
function createConfidenceBadge(confidence) {
    let badgeClass = 'confidence-low';
    let icon = 'fas fa-exclamation-triangle';
    
    if (confidence >= 80) {
        badgeClass = 'confidence-high';
        icon = 'fas fa-check-circle';
    } else if (confidence >= 60) {
        badgeClass = 'confidence-medium';
        icon = 'fas fa-info-circle';
    }
    
    return `
        <div class="confidence-badge ${badgeClass}">
            <i class="${icon}"></i> ${confidence.toFixed(1)}% Confidence
        </div>
    `;
}

/**
 * Create reasoning chain visualization
 */
function createReasoningChain(reasoningSteps) {
    if (!reasoningSteps || reasoningSteps.length === 0) {
        return '';
    }
    
    let stepsHTML = '';
    reasoningSteps.forEach((step, index) => {
        stepsHTML += `
            <div class="reasoning-step">
                <div class="step-header">
                    <span><i class="fas fa-cog"></i> Step ${step.step_number}: ${escapeHtml(step.description)}</span>
                    <span class="step-confidence">${step.confidence.toFixed(1)}%</span>
                </div>
                <div class="evidence">
                    <strong>Evidence:</strong> ${escapeHtml(step.evidence)}
                </div>
                <div class="reasoning-text">
                    ${escapeHtml(step.reasoning)}
                </div>
            </div>
        `;
    });
    
    return `
        <div class="reasoning-chain">
            <h6><i class="fas fa-brain"></i> Reasoning Process</h6>
            ${stepsHTML}
        </div>
    `;
}

/**
 * Create sources section
 */
function createSourcesSection(sources) {
    if (!sources || sources.length === 0) {
        return '';
    }
    
    const sourcesList = sources.map(source => `<li>${escapeHtml(source)}</li>`).join('');
    
    return `
        <div class="sources">
            <h6><i class="fas fa-book"></i> Sources & Evidence</h6>
            <ul>${sourcesList}</ul>
        </div>
    `;
}

/**
 * Create alternatives section
 */
function createAlternativesSection(alternatives) {
    if (!alternatives || alternatives.length === 0) {
        return '';
    }
    
    const alternativesList = alternatives.map(alt => `<li>${escapeHtml(alt)}</li>`).join('');
    
    return `
        <div class="alternatives">
            <h6><i class="fas fa-random"></i> Alternative Perspectives</h6>
            <ul>${alternativesList}</ul>
        </div>
    `;
}

/**
 * Create uncertainty factors section
 */
function createUncertaintySection(uncertaintyFactors) {
    if (!uncertaintyFactors || uncertaintyFactors.length === 0) {
        return '';
    }
    
    const factorsList = uncertaintyFactors.map(factor => `<li>${escapeHtml(factor)}</li>`).join('');
    
    return `
        <div class="uncertainty-factors">
            <h6><i class="fas fa-exclamation-triangle"></i> Uncertainty Factors</h6>
            <ul>${factorsList}</ul>
        </div>
    `;
}

/**
 * Add error message
 */
function addErrorMessage(errorText) {
    const messagesContainer = document.getElementById('chat-messages');
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message';
    
    messageDiv.innerHTML = `
        <div class="message-content">
            <div class="avatar">
                <i class="fas fa-exclamation-triangle text-danger"></i>
            </div>
            <div class="content">
                <div class="alert alert-danger mb-0" role="alert">
                    <strong>Error:</strong> ${escapeHtml(errorText)}
                </div>
            </div>
        </div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    scrollToBottom();
}

/**
 * Show loading indicator
 */
function showLoading() {
    isLoading = true;
    const modal = new bootstrap.Modal(document.getElementById('loadingModal'));
    modal.show();
}

/**
 * Hide loading indicator
 */
function hideLoading() {
    isLoading = false;
    const modal = bootstrap.Modal.getInstance(document.getElementById('loadingModal'));
    if (modal) {
        modal.hide();
    }
}

/**
 * Get conversation summary
 */
async function getSummary() {
    try {
        const response = await fetch('/api/summary');
        const data = await response.json();
        
        if (response.ok) {
            displaySummary(data);
        } else {
            alert('Error getting summary: ' + (data.error || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error getting summary:', error);
        alert('Failed to get conversation summary');
    }
}

/**
 * Display conversation summary
 */
function displaySummary(summary) {
    const summaryCard = document.getElementById('summary-card');
    const summaryContent = document.getElementById('summary-content');
    
    if (summary.message) {
        summaryContent.innerHTML = `<p class="text-muted small">${summary.message}</p>`;
    } else {
        let uncertaintyFactorsHTML = '';
        if (summary.common_uncertainty_factors && summary.common_uncertainty_factors.length > 0) {
            uncertaintyFactorsHTML = '<h6 class="small">Common Uncertainties:</h6><ul class="small">';
            summary.common_uncertainty_factors.slice(0, 3).forEach(([factor, count]) => {
                uncertaintyFactorsHTML += `<li>${escapeHtml(factor)} (${count})</li>`;
            });
            uncertaintyFactorsHTML += '</ul>';
        }
        
        summaryContent.innerHTML = `
            <p class="small mb-2"><strong>Exchanges:</strong> ${summary.total_exchanges}</p>
            <p class="small mb-2"><strong>Avg Confidence:</strong> ${summary.average_confidence.toFixed(1)}%</p>
            ${uncertaintyFactorsHTML}
        `;
    }
    
    summaryCard.style.display = 'block';
}

/**
 * Clear conversation
 */
async function clearConversation() {
    if (!confirm('Are you sure you want to clear the conversation?')) {
        return;
    }
    
    try {
        const response = await fetch('/api/clear', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        
        if (response.ok) {
            // Clear messages
            const messagesContainer = document.getElementById('chat-messages');
            messagesContainer.innerHTML = `
                <div class="message bot-message">
                    <div class="message-content">
                        <div class="avatar">
                            <i class="fas fa-robot"></i>
                        </div>
                        <div class="content">
                            <p>👋 Hello! I'm your Explainable AI assistant. I provide transparent reasoning for all my responses. Ask me anything!</p>
                        </div>
                    </div>
                </div>
            `;
            
            // Hide summary
            document.getElementById('summary-card').style.display = 'none';
            
            // Focus input
            focusInput();
        } else {
            alert('Error clearing conversation');
        }
    } catch (error) {
        console.error('Error clearing conversation:', error);
        alert('Failed to clear conversation');
    }
}

/**
 * Scroll to bottom of messages
 */
function scrollToBottom() {
    const messagesContainer = document.getElementById('chat-messages');
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Format timestamp
 */
function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
}

/**
 * Mobile menu toggle (for responsive design)
 */
function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.toggle('show');
}