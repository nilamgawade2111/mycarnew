import React, { useState, useRef, useEffect, useCallback } from 'react';

/**
 * Chat Component - MyCar Customer Communication
 *
 * A React chat component for customer enquiries with automotive-themed styling.
 * Supports real-time messaging, mobile responsiveness, and accessibility features.
 */

const AUTOMOTIVE_THEME = {
  colors: {
    primary: '#1a365d',      // Deep automotive blue
    secondary: '#2d4a6f',    // Secondary blue
    accent: '#c53030',       // Accent red (brake calipers)
    background: '#f7fafc',   // Light background
    surface: '#ffffff',      // White surface
    text: '#1a202c',         // Dark text
    textLight: '#718096',    // Light text
    border: '#e2e8f0',       // Border color
    success: '#38a169',      // Success green
    error: '#e53e3e',        // Error red
  },
  fonts: {
    base: '16px',            // Base font size (readable, accessible)
    small: '14px',           // Small text
    heading: '18px',         // Heading size
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
  },
  breakpoints: {
    mobile: '480px',
    tablet: '768px',
    desktop: '1024px',
  },
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    maxHeight: '600px',
    width: '100%',
    maxWidth: '400px',
    backgroundColor: AUTOMOTIVE_THEME.colors.surface,
    borderRadius: '8px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    fontSize: AUTOMOTIVE_THEME.fonts.base,
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    padding: AUTOMOTIVE_THEME.spacing.md,
    backgroundColor: AUTOMOTIVE_THEME.colors.primary,
    color: AUTOMOTIVE_THEME.colors.surface,
  },
  headerTitle: {
    margin: 0,
    fontSize: AUTOMOTIVE_THEME.fonts.heading,
    fontWeight: 600,
  },
  headerStatus: {
    marginLeft: 'auto',
    display: 'flex',
    alignItems: 'center',
    fontSize: AUTOMOTIVE_THEME.fonts.small,
  },
  statusIndicator: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: AUTOMOTIVE_THEME.colors.success,
    marginRight: AUTOMOTIVE_THEME.spacing.xs,
  },
  messagesContainer: {
    flex: 1,
    overflowY: 'auto',
    padding: AUTOMOTIVE_THEME.spacing.md,
    backgroundColor: AUTOMOTIVE_THEME.colors.background,
  },
  messageList: {
    display: 'flex',
    flexDirection: 'column',
    gap: AUTOMOTIVE_THEME.spacing.sm,
  },
  message: {
    display: 'flex',
    flexDirection: 'column',
    maxWidth: '80%',
    padding: AUTOMOTIVE_THEME.spacing.sm + ' ' + AUTOMOTIVE_THEME.spacing.md,
    borderRadius: '12px',
    fontSize: AUTOMOTIVE_THEME.fonts.base,
    lineHeight: 1.5,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: AUTOMOTIVE_THEME.colors.primary,
    color: AUTOMOTIVE_THEME.colors.surface,
    borderBottomRightRadius: '4px',
  },
  systemMessage: {
    alignSelf: 'flex-start',
    backgroundColor: AUTOMOTIVE_THEME.colors.surface,
    color: AUTOMOTIVE_THEME.colors.text,
    border: `1px solid ${AUTOMOTIVE_THEME.colors.border}`,
    borderBottomLeftRadius: '4px',
  },
  messageTimestamp: {
    fontSize: '12px',
    color: AUTOMOTIVE_THEME.colors.textLight,
    marginTop: AUTOMOTIVE_THEME.spacing.xs,
    alignSelf: 'flex-end',
  },
  inputContainer: {
    display: 'flex',
    padding: AUTOMOTIVE_THEME.spacing.md,
    backgroundColor: AUTOMOTIVE_THEME.colors.surface,
    borderTop: `1px solid ${AUTOMOTIVE_THEME.colors.border}`,
  },
  input: {
    flex: 1,
    padding: AUTOMOTIVE_THEME.spacing.sm + ' ' + AUTOMOTIVE_THEME.spacing.md,
    fontSize: AUTOMOTIVE_THEME.fonts.base,
    border: `1px solid ${AUTOMOTIVE_THEME.colors.border}`,
    borderRadius: '24px',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  submitButton: {
    marginLeft: AUTOMOTIVE_THEME.spacing.sm,
    padding: AUTOMOTIVE_THEME.spacing.sm + ' ' + AUTOMOTIVE_THEME.spacing.md,
    backgroundColor: AUTOMOTIVE_THEME.colors.primary,
    color: AUTOMOTIVE_THEME.colors.surface,
    border: 'none',
    borderRadius: '24px',
    fontSize: AUTOMOTIVE_THEME.fonts.base,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  submitButtonDisabled: {
    backgroundColor: AUTOMOTIVE_THEME.colors.textLight,
    cursor: 'not-allowed',
  },
  loadingIndicator: {
    display: 'flex',
    alignItems: 'center',
    padding: AUTOMOTIVE_THEME.spacing.sm + ' ' + AUTOMOTIVE_THEME.spacing.md,
    alignSelf: 'flex-start',
    backgroundColor: AUTOMOTIVE_THEME.colors.surface,
    border: `1px solid ${AUTOMOTIVE_THEME.colors.border}`,
    borderRadius: '12px',
  },
  loadingDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: AUTOMOTIVE_THEME.colors.textLight,
    margin: '0 2px',
    animation: 'pulse 1.4s infinite ease-in-out',
  },
  errorMessage: {
    padding: AUTOMOTIVE_THEME.spacing.sm,
    backgroundColor: '#fed7d7',
    color: AUTOMOTIVE_THEME.colors.error,
    borderRadius: '4px',
    fontSize: AUTOMOTIVE_THEME.fonts.small,
    marginTop: AUTOMOTIVE_THEME.spacing.sm,
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    color: AUTOMOTIVE_THEME.colors.textLight,
    textAlign: 'center',
    padding: AUTOMOTIVE_THEME.spacing.lg,
  },
};

// Mobile responsive styles
const mobileStyles = {
  container: {
    ...styles.container,
    maxWidth: '100%',
    maxHeight: '100%',
    borderRadius: 0,
  },
};

/**
 * Message component to display individual chat messages
 */
const Message = ({ message, isUser }) => {
  const messageStyle = {
    ...styles.message,
    ...(isUser ? styles.userMessage : styles.systemMessage),
  };

  const timestampStyle = {
    ...styles.messageTimestamp,
    ...(isUser ? { color: 'rgba(255, 255, 255, 0.7)' } : {}),
  };

  return (
    <div
      className={`chat-message ${isUser ? 'user-message' : 'system-message'}`}
      style={messageStyle}
      role="article"
      aria-label={`${isUser ? 'Your message' : 'Support message'}: ${message.text}`}
      data-testid={isUser ? 'user-message' : 'system-message'}
    >
      <span className="message-text">{message.text}</span>
      <span
        className="message-timestamp"
        style={timestampStyle}
        aria-label={`Sent at ${message.timestamp}`}
      >
        {message.timestamp}
      </span>
    </div>
  );
};

/**
 * Loading indicator component
 */
const LoadingIndicator = () => (
  <div
    className="loading-indicator"
    style={styles.loadingIndicator}
    role="status"
    aria-label="Message is being processed"
    data-testid="loading-indicator"
  >
    <span style={{ ...styles.loadingDot, animationDelay: '0s' }} />
    <span style={{ ...styles.loadingDot, animationDelay: '0.2s' }} />
    <span style={{ ...styles.loadingDot, animationDelay: '0.4s' }} />
    <span className="visually-hidden">Loading...</span>
  </div>
);

/**
 * Main Chat component
 */
const Chat = ({
  onSendMessage,
  initialMessages = [],
  title = 'MyCar Support',
  placeholder = 'Type your message...',
  disabled = false,
  isMobile = false,
  onlineStatus = true,
  className = '',
  testId = 'chat-component',
}) => {
  const [messages, setMessages] = useState(initialMessages);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll to bottom when new messages arrive
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  // Format timestamp
  const formatTimestamp = () => {
    const now = new Date();
    return now.toLocaleTimeString('en-AU', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  // Handle input change
  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    setError(null);
  };

  // Handle message submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedValue = inputValue.trim();

    // Validate empty submission
    if (!trimmedValue) {
      setError('Please enter a message before sending.');
      return;
    }

    // Create new message
    const newMessage = {
      id: Date.now(),
      text: trimmedValue,
      timestamp: formatTimestamp(),
      isUser: true,
    };

    // Add message to list
    setMessages(prevMessages => [...prevMessages, newMessage]);

    // Clear input
    setInputValue('');

    // Show loading state
    setIsLoading(true);
    setError(null);

    try {
      // Call external handler if provided
      if (onSendMessage) {
        const response = await onSendMessage(trimmedValue);

        if (response) {
          const systemMessage = {
            id: Date.now() + 1,
            text: response,
            timestamp: formatTimestamp(),
            isUser: false,
          };
          setMessages(prevMessages => [...prevMessages, systemMessage]);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
      // Refocus input for continued typing
      inputRef.current?.focus();
    }
  };

  // Handle keyboard shortcuts
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const containerStyle = isMobile ? mobileStyles.container : styles.container;

  return (
    <div
      className={`chat-container ${className}`}
      style={containerStyle}
      data-testid={testId}
      role="region"
      aria-label="Chat support"
    >
      {/* Header */}
      <header className="chat-header" style={styles.header}>
        <h2 className="chat-title" style={styles.headerTitle}>{title}</h2>
        <div className="chat-status" style={styles.headerStatus}>
          <span
            className="status-indicator"
            style={{
              ...styles.statusIndicator,
              backgroundColor: onlineStatus ? AUTOMOTIVE_THEME.colors.success : AUTOMOTIVE_THEME.colors.textLight,
            }}
            aria-hidden="true"
          />
          <span>{onlineStatus ? 'Online' : 'Offline'}</span>
        </div>
      </header>

      {/* Messages Area */}
      <div
        className="chat-messages"
        style={styles.messagesContainer}
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
        data-testid="messages-container"
      >
        {messages.length === 0 ? (
          <div className="empty-state" style={styles.emptyState} data-testid="empty-state">
            <p>Welcome to MyCar Support!</p>
            <p>How can we help you with your tyre enquiry today?</p>
          </div>
        ) : (
          <div className="message-list" style={styles.messageList}>
            {messages.map((message) => (
              <Message
                key={message.id}
                message={message}
                isUser={message.isUser}
              />
            ))}
          </div>
        )}

        {isLoading && <LoadingIndicator />}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form
        className="chat-input-container"
        style={styles.inputContainer}
        onSubmit={handleSubmit}
        aria-label="Send a message"
      >
        <input
          ref={inputRef}
          type="text"
          className="chat-input"
          style={styles.input}
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled || isLoading}
          aria-label="Message input"
          data-testid="chat-input"
          autoComplete="off"
        />
        <button
          type="submit"
          className="chat-submit-button"
          style={{
            ...styles.submitButton,
            ...((disabled || isLoading) ? styles.submitButtonDisabled : {}),
          }}
          disabled={disabled || isLoading}
          aria-label="Send message"
          data-testid="submit-button"
        >
          Send
        </button>
      </form>

      {/* Error Message */}
      {error && (
        <div
          className="chat-error"
          style={styles.errorMessage}
          role="alert"
          aria-live="assertive"
          data-testid="error-message"
        >
          {error}
        </div>
      )}

      {/* CSS for animations */}
      <style>{`
        @keyframes pulse {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.5; }
          40% { transform: scale(1); opacity: 1; }
        }

        .visually-hidden {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }

        .chat-input:focus {
          border-color: ${AUTOMOTIVE_THEME.colors.primary};
          box-shadow: 0 0 0 2px rgba(26, 54, 93, 0.2);
        }

        .chat-submit-button:hover:not(:disabled) {
          background-color: ${AUTOMOTIVE_THEME.colors.secondary};
        }

        @media (max-width: ${AUTOMOTIVE_THEME.breakpoints.mobile}) {
          .chat-container {
            max-width: 100% !important;
            border-radius: 0 !important;
          }
          .chat-message {
            max-width: 90% !important;
          }
        }

        @media (max-width: ${AUTOMOTIVE_THEME.breakpoints.tablet}) {
          .chat-container {
            max-width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

// Export theme for testing
export { AUTOMOTIVE_THEME };
export default Chat;
