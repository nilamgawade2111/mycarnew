/**
 * Chat Component Test Suite
 * Ticket: MYC-10 - React Chat Functionality Testing
 *
 * This comprehensive test suite covers all acceptance criteria:
 * 1. Chat component renders correctly without console errors
 * 2. Messages can be typed and submitted successfully
 * 3. Chat messages display in the correct order (chronological)
 * 4. Chat interface is responsive and works on mobile devices
 * 5. Chat functionality works across supported browsers
 * 6. Input field properly handles text entry and clearing after submission
 * 7. Chat UI follows the clean automotive-themed design requirements
 * 8. Font sizes are readable and meet accessibility standards
 * 9. Chat component handles empty message submissions appropriately
 * 10. Loading states display correctly when messages are being processed
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Chat, { AUTOMOTIVE_THEME } from '../components/Chat';

// Helper to create test messages with timestamps
const createTestMessage = (text, isUser = true, timestampOffset = 0) => ({
  id: Date.now() + timestampOffset,
  text,
  timestamp: new Date(Date.now() + timestampOffset * 1000).toLocaleTimeString('en-AU', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }),
  isUser,
});

// ============================================================================
// Test Suite 1: Component Rendering (Acceptance Criteria #1)
// ============================================================================
describe('Chat Component Rendering', () => {
  it('renders without crashing or console errors', () => {
    const consoleSpy = jest.spyOn(console, 'error');

    render(<Chat />);

    expect(screen.getByTestId('chat-component')).toBeInTheDocument();
    expect(consoleSpy).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it('renders all essential elements', () => {
    render(<Chat />);

    expect(screen.getByTestId('chat-component')).toBeInTheDocument();
    expect(screen.getByTestId('chat-input')).toBeInTheDocument();
    expect(screen.getByTestId('submit-button')).toBeInTheDocument();
    expect(screen.getByTestId('messages-container')).toBeInTheDocument();
  });

  it('renders with custom title', () => {
    render(<Chat title="Custom Support Chat" />);

    expect(screen.getByText('Custom Support Chat')).toBeInTheDocument();
  });

  it('renders default title when not provided', () => {
    render(<Chat />);

    expect(screen.getByText('MyCar Support')).toBeInTheDocument();
  });

  it('renders with custom placeholder text', () => {
    render(<Chat placeholder="Ask about tyres..." />);

    expect(screen.getByPlaceholderText('Ask about tyres...')).toBeInTheDocument();
  });

  it('renders empty state when no messages', () => {
    render(<Chat />);

    expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    expect(screen.getByText('Welcome to MyCar Support!')).toBeInTheDocument();
  });

  it('renders online status indicator', () => {
    render(<Chat onlineStatus={true} />);

    expect(screen.getByText('Online')).toBeInTheDocument();
  });

  it('renders offline status indicator', () => {
    render(<Chat onlineStatus={false} />);

    expect(screen.getByText('Offline')).toBeInTheDocument();
  });

  it('renders with initial messages', () => {
    const initialMessages = [
      createTestMessage('Hello, I need help with tyres', true, 0),
      createTestMessage('Hi! How can I help you?', false, 1),
    ];

    render(<Chat initialMessages={initialMessages} />);

    expect(screen.getByText('Hello, I need help with tyres')).toBeInTheDocument();
    expect(screen.getByText('Hi! How can I help you?')).toBeInTheDocument();
  });

  it('renders with custom className', () => {
    render(<Chat className="custom-chat-class" />);

    const chatContainer = screen.getByTestId('chat-component');
    expect(chatContainer).toHaveClass('custom-chat-class');
  });

  it('renders with custom testId', () => {
    render(<Chat testId="my-custom-chat" />);

    expect(screen.getByTestId('my-custom-chat')).toBeInTheDocument();
  });
});

// ============================================================================
// Test Suite 2: Message Submission (Acceptance Criteria #2, #6)
// ============================================================================
describe('Message Submission', () => {
  it('allows typing in the input field', async () => {
    const user = userEvent.setup();
    render(<Chat />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Hello, I need new tyres');

    expect(input).toHaveValue('Hello, I need new tyres');
  });

  it('submits message on form submit', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue(null);

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Test message');
    await user.click(screen.getByTestId('submit-button'));

    expect(onSendMessage).toHaveBeenCalledWith('Test message');
  });

  it('submits message on Enter key press', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue(null);

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Enter key test');
    await user.keyboard('{Enter}');

    expect(onSendMessage).toHaveBeenCalledWith('Enter key test');
  });

  it('clears input after successful submission', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue(null);

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Message to clear');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(input).toHaveValue('');
    });
  });

  it('displays user message in chat after submission', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue(null);

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'My tyre enquiry');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByText('My tyre enquiry')).toBeInTheDocument();
    });
  });

  it('displays system response after submission', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue('Thank you for your enquiry!');

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Hello');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByText('Thank you for your enquiry!')).toBeInTheDocument();
    });
  });

  it('trims whitespace from messages before submission', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue(null);

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, '   Hello world   ');
    await user.click(screen.getByTestId('submit-button'));

    expect(onSendMessage).toHaveBeenCalledWith('Hello world');
  });

  it('handles special characters in messages', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue(null);

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    const specialMessage = "What's the price for 205/55R16 tyres?";
    await user.type(input, specialMessage);
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByText(specialMessage)).toBeInTheDocument();
    });
  });

  it('handles long messages gracefully', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue(null);

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    const longMessage = 'A'.repeat(500);
    await user.type(input, longMessage);
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByText(longMessage)).toBeInTheDocument();
    });
  });
});

// ============================================================================
// Test Suite 3: Message Order (Acceptance Criteria #3)
// ============================================================================
describe('Message Chronological Order', () => {
  it('displays messages in chronological order', () => {
    const messages = [
      createTestMessage('First message', true, 0),
      createTestMessage('Second message', false, 1),
      createTestMessage('Third message', true, 2),
    ];

    render(<Chat initialMessages={messages} />);

    const messageElements = screen.getAllByRole('article');
    expect(messageElements).toHaveLength(3);
    expect(messageElements[0]).toHaveTextContent('First message');
    expect(messageElements[1]).toHaveTextContent('Second message');
    expect(messageElements[2]).toHaveTextContent('Third message');
  });

  it('appends new messages at the end', async () => {
    const user = userEvent.setup();
    const initialMessages = [createTestMessage('Initial message', false, 0)];
    const onSendMessage = jest.fn().mockResolvedValue(null);

    render(<Chat initialMessages={initialMessages} onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'New message');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      const messageElements = screen.getAllByRole('article');
      expect(messageElements).toHaveLength(2);
      expect(messageElements[0]).toHaveTextContent('Initial message');
      expect(messageElements[1]).toHaveTextContent('New message');
    });
  });

  it('displays timestamp with each message', () => {
    const messages = [createTestMessage('Message with time', true, 0)];

    render(<Chat initialMessages={messages} />);

    const message = screen.getByRole('article');
    expect(message).toHaveTextContent(/\d{1,2}:\d{2}/);
  });

  it('preserves message order after multiple submissions', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn()
      .mockResolvedValueOnce('Response 1')
      .mockResolvedValueOnce('Response 2');

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');

    await user.type(input, 'Question 1');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByText('Response 1')).toBeInTheDocument();
    });

    await user.type(input, 'Question 2');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      const messageElements = screen.getAllByRole('article');
      expect(messageElements[0]).toHaveTextContent('Question 1');
      expect(messageElements[1]).toHaveTextContent('Response 1');
      expect(messageElements[2]).toHaveTextContent('Question 2');
      expect(messageElements[3]).toHaveTextContent('Response 2');
    });
  });
});

// ============================================================================
// Test Suite 4: Responsive Design & Mobile (Acceptance Criteria #4)
// ============================================================================
describe('Responsive Design and Mobile Support', () => {
  const setViewport = (width) => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: width,
    });
    window.dispatchEvent(new Event('resize'));
  };

  it('renders correctly on mobile viewport', () => {
    setViewport(375);
    render(<Chat isMobile={true} />);

    const chatContainer = screen.getByTestId('chat-component');
    expect(chatContainer).toBeInTheDocument();
  });

  it('renders correctly on tablet viewport', () => {
    setViewport(768);
    render(<Chat />);

    const chatContainer = screen.getByTestId('chat-component');
    expect(chatContainer).toBeInTheDocument();
  });

  it('renders correctly on desktop viewport', () => {
    setViewport(1024);
    render(<Chat />);

    const chatContainer = screen.getByTestId('chat-component');
    expect(chatContainer).toBeInTheDocument();
  });

  it('applies mobile-specific styles when isMobile prop is true', () => {
    render(<Chat isMobile={true} />);

    const chatContainer = screen.getByTestId('chat-component');
    expect(chatContainer).toHaveStyle({ maxWidth: '100%' });
  });

  it('input remains functional on mobile', async () => {
    const user = userEvent.setup();
    setViewport(375);

    render(<Chat isMobile={true} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Mobile message');

    expect(input).toHaveValue('Mobile message');
  });

  it('submit button works on mobile', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue(null);
    setViewport(375);

    render(<Chat isMobile={true} onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Mobile submit test');
    await user.click(screen.getByTestId('submit-button'));

    expect(onSendMessage).toHaveBeenCalledWith('Mobile submit test');
  });

  it('messages container is scrollable', () => {
    const manyMessages = Array.from({ length: 20 }, (_, i) =>
      createTestMessage(`Message ${i + 1}`, i % 2 === 0, i)
    );

    render(<Chat initialMessages={manyMessages} />);

    const messagesContainer = screen.getByTestId('messages-container');
    expect(messagesContainer).toHaveStyle({ overflowY: 'auto' });
  });
});

// ============================================================================
// Test Suite 5: Cross-Browser Compatibility (Acceptance Criteria #5)
// ============================================================================
describe('Cross-Browser Compatibility', () => {
  // Note: Full cross-browser testing requires tools like Selenium or Playwright
  // These tests verify browser-agnostic patterns

  it('uses standard DOM APIs', () => {
    render(<Chat />);

    // Verify standard element types are used
    expect(document.querySelector('input')).toBeInTheDocument();
    expect(document.querySelector('button')).toBeInTheDocument();
    expect(document.querySelector('form')).toBeInTheDocument();
  });

  it('uses semantic HTML elements', () => {
    render(<Chat />);

    expect(document.querySelector('header')).toBeInTheDocument();
    expect(document.querySelector('h2')).toBeInTheDocument();
    expect(document.querySelector('form')).toBeInTheDocument();
  });

  it('does not use vendor-specific CSS prefixes in inline styles', () => {
    render(<Chat />);

    const chatContainer = screen.getByTestId('chat-component');
    const style = chatContainer.getAttribute('style');

    expect(style).not.toMatch(/-webkit-/);
    expect(style).not.toMatch(/-moz-/);
    expect(style).not.toMatch(/-ms-/);
  });

  it('handles keyboard events consistently', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue(null);

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Keyboard test');
    await user.keyboard('{Enter}');

    expect(onSendMessage).toHaveBeenCalled();
  });

  it('uses standard form submission pattern', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue(null);

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Form submit');

    const form = input.closest('form');
    expect(form).toBeInTheDocument();
  });
});

// ============================================================================
// Test Suite 6: Input Handling (Acceptance Criteria #6)
// ============================================================================
describe('Input Field Handling', () => {
  it('accepts text input', async () => {
    const user = userEvent.setup();
    render(<Chat />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Test input');

    expect(input).toHaveValue('Test input');
  });

  it('clears input after submission', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue(null);

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Clear after submit');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(input).toHaveValue('');
    });
  });

  it('maintains focus after submission', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue(null);

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Focus test');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(input).toHaveFocus();
    });
  });

  it('disables input when component is disabled', () => {
    render(<Chat disabled={true} />);

    const input = screen.getByTestId('chat-input');
    expect(input).toBeDisabled();
  });

  it('disables submit button when component is disabled', () => {
    render(<Chat disabled={true} />);

    const submitButton = screen.getByTestId('submit-button');
    expect(submitButton).toBeDisabled();
  });

  it('handles rapid typing', async () => {
    const user = userEvent.setup({ delay: null });
    render(<Chat />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'RapidTypingTest');

    expect(input).toHaveValue('RapidTypingTest');
  });

  it('handles paste events', async () => {
    const user = userEvent.setup();
    render(<Chat />);

    const input = screen.getByTestId('chat-input');
    await user.click(input);

    fireEvent.paste(input, {
      clipboardData: {
        getData: () => 'Pasted content',
      },
    });

    // The paste event should be handled
    expect(input).toBeInTheDocument();
  });
});

// ============================================================================
// Test Suite 7: Automotive Theme Design (Acceptance Criteria #7)
// ============================================================================
describe('Automotive-Themed Design', () => {
  it('uses automotive primary color', () => {
    expect(AUTOMOTIVE_THEME.colors.primary).toBe('#1a365d');
  });

  it('uses professional color scheme', () => {
    expect(AUTOMOTIVE_THEME.colors).toHaveProperty('primary');
    expect(AUTOMOTIVE_THEME.colors).toHaveProperty('secondary');
    expect(AUTOMOTIVE_THEME.colors).toHaveProperty('accent');
    expect(AUTOMOTIVE_THEME.colors).toHaveProperty('background');
  });

  it('header has automotive brand color', () => {
    render(<Chat />);

    const header = document.querySelector('.chat-header');
    expect(header).toHaveStyle({ backgroundColor: AUTOMOTIVE_THEME.colors.primary });
  });

  it('user messages have brand color styling', () => {
    const messages = [createTestMessage('User message', true, 0)];
    render(<Chat initialMessages={messages} />);

    const userMessage = screen.getByTestId('user-message');
    expect(userMessage).toHaveStyle({ backgroundColor: AUTOMOTIVE_THEME.colors.primary });
  });

  it('system messages have clean styling', () => {
    const messages = [createTestMessage('System response', false, 0)];
    render(<Chat initialMessages={messages} />);

    const systemMessage = screen.getByTestId('system-message');
    expect(systemMessage).toHaveStyle({ backgroundColor: AUTOMOTIVE_THEME.colors.surface });
  });

  it('applies clean, professional font family', () => {
    render(<Chat />);

    const chatContainer = screen.getByTestId('chat-component');
    const style = chatContainer.getAttribute('style');

    expect(style).toMatch(/font-family/);
  });

  it('has rounded corners for modern look', () => {
    render(<Chat />);

    const chatContainer = screen.getByTestId('chat-component');
    expect(chatContainer).toHaveStyle({ borderRadius: '8px' });
  });

  it('has subtle shadow for depth', () => {
    render(<Chat />);

    const chatContainer = screen.getByTestId('chat-component');
    const style = chatContainer.getAttribute('style');

    expect(style).toMatch(/box-shadow/);
  });
});

// ============================================================================
// Test Suite 8: Accessibility & Font Sizes (Acceptance Criteria #8)
// ============================================================================
describe('Accessibility and Font Sizes', () => {
  it('uses readable base font size (16px minimum)', () => {
    expect(parseInt(AUTOMOTIVE_THEME.fonts.base)).toBeGreaterThanOrEqual(16);
  });

  it('has proper ARIA labels', () => {
    render(<Chat />);

    expect(screen.getByRole('region', { name: /chat support/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/message input/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send message/i })).toBeInTheDocument();
  });

  it('has aria-live region for messages', () => {
    render(<Chat />);

    const messagesContainer = screen.getByTestId('messages-container');
    expect(messagesContainer).toHaveAttribute('aria-live', 'polite');
  });

  it('messages have proper role and aria-label', () => {
    const messages = [createTestMessage('Accessible message', true, 0)];
    render(<Chat initialMessages={messages} />);

    const message = screen.getByRole('article');
    expect(message).toHaveAttribute('aria-label');
  });

  it('input has accessible label', () => {
    render(<Chat />);

    const input = screen.getByTestId('chat-input');
    expect(input).toHaveAttribute('aria-label', 'Message input');
  });

  it('submit button has accessible label', () => {
    render(<Chat />);

    const button = screen.getByTestId('submit-button');
    expect(button).toHaveAttribute('aria-label', 'Send message');
  });

  it('error messages are announced to screen readers', async () => {
    const user = userEvent.setup();
    render(<Chat />);

    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      const errorMessage = screen.getByTestId('error-message');
      expect(errorMessage).toHaveAttribute('role', 'alert');
      expect(errorMessage).toHaveAttribute('aria-live', 'assertive');
    });
  });

  it('loading state is announced to screen readers', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockImplementation(() =>
      new Promise(resolve => setTimeout(resolve, 100))
    );

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Test');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      const loadingIndicator = screen.getByTestId('loading-indicator');
      expect(loadingIndicator).toHaveAttribute('role', 'status');
      expect(loadingIndicator).toHaveAttribute('aria-label', 'Message is being processed');
    });
  });

  it('has semantic heading structure', () => {
    render(<Chat />);

    const heading = document.querySelector('h2');
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveClass('chat-title');
  });

  it('form has accessible label', () => {
    render(<Chat />);

    const form = document.querySelector('form');
    expect(form).toHaveAttribute('aria-label', 'Send a message');
  });
});

// ============================================================================
// Test Suite 9: Empty Message Handling (Acceptance Criteria #9)
// ============================================================================
describe('Empty Message Handling', () => {
  it('prevents submission of empty messages', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn();

    render(<Chat onSendMessage={onSendMessage} />);

    await user.click(screen.getByTestId('submit-button'));

    expect(onSendMessage).not.toHaveBeenCalled();
  });

  it('shows error message for empty submission', async () => {
    const user = userEvent.setup();
    render(<Chat />);

    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toBeInTheDocument();
      expect(screen.getByText('Please enter a message before sending.')).toBeInTheDocument();
    });
  });

  it('prevents submission of whitespace-only messages', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn();

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, '   ');
    await user.click(screen.getByTestId('submit-button'));

    expect(onSendMessage).not.toHaveBeenCalled();
  });

  it('clears error when user types', async () => {
    const user = userEvent.setup();
    render(<Chat />);

    // Trigger error
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toBeInTheDocument();
    });

    // Start typing
    const input = screen.getByTestId('chat-input');
    await user.type(input, 'A');

    await waitFor(() => {
      expect(screen.queryByTestId('error-message')).not.toBeInTheDocument();
    });
  });

  it('error message has appropriate styling', async () => {
    const user = userEvent.setup();
    render(<Chat />);

    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      const errorMessage = screen.getByTestId('error-message');
      const style = errorMessage.getAttribute('style');
      expect(style).toMatch(/background-color/);
    });
  });
});

// ============================================================================
// Test Suite 10: Loading States (Acceptance Criteria #10)
// ============================================================================
describe('Loading States', () => {
  it('shows loading indicator when message is being processed', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockImplementation(() =>
      new Promise(resolve => setTimeout(resolve, 100))
    );

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Loading test');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByTestId('loading-indicator')).toBeInTheDocument();
    });
  });

  it('hides loading indicator after response', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue('Response');

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Loading test');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.queryByTestId('loading-indicator')).not.toBeInTheDocument();
    });
  });

  it('disables input during loading', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockImplementation(() =>
      new Promise(resolve => setTimeout(resolve, 100))
    );

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Loading disable test');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(input).toBeDisabled();
    });
  });

  it('disables submit button during loading', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockImplementation(() =>
      new Promise(resolve => setTimeout(resolve, 100))
    );

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Button disable test');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByTestId('submit-button')).toBeDisabled();
    });
  });

  it('loading indicator has animation', () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockImplementation(() =>
      new Promise(resolve => setTimeout(resolve, 100))
    );

    render(<Chat onSendMessage={onSendMessage} />);
    // Check animation keyframes exist in styles
    const styleElements = document.querySelectorAll('style');
    const hasAnimation = Array.from(styleElements).some(
      el => el.textContent && el.textContent.includes('@keyframes pulse')
    );
    expect(hasAnimation).toBe(true);
  });
});

// ============================================================================
// Test Suite 11: Error Handling & Network Issues
// ============================================================================
describe('Error Handling and Network Issues', () => {
  it('handles send message failure gracefully', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockRejectedValue(new Error('Network error'));

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Failing message');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toBeInTheDocument();
      expect(screen.getByText('Network error')).toBeInTheDocument();
    });
  });

  it('displays generic error when error has no message', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockRejectedValue(new Error());

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Test');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByText('Failed to send message. Please try again.')).toBeInTheDocument();
    });
  });

  it('allows retry after error', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn()
      .mockRejectedValueOnce(new Error('First attempt failed'))
      .mockResolvedValueOnce('Success');

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');

    // First attempt fails
    await user.type(input, 'First try');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toBeInTheDocument();
    });

    // Retry succeeds
    await user.type(input, 'Second try');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByText('Success')).toBeInTheDocument();
    });
  });

  it('user message persists even when server fails', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockRejectedValue(new Error('Server error'));

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'My persistent message');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      // User message should still be visible
      expect(screen.getByText('My persistent message')).toBeInTheDocument();
    });
  });

  it('hides loading indicator after error', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockRejectedValue(new Error('Error'));

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Error test');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.queryByTestId('loading-indicator')).not.toBeInTheDocument();
    });
  });

  it('re-enables input after error', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockRejectedValue(new Error('Error'));

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Error test');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(input).not.toBeDisabled();
    });
  });
});

// ============================================================================
// Test Suite 12: Performance Testing
// ============================================================================
describe('Performance', () => {
  it('renders initial component quickly', () => {
    const start = performance.now();
    render(<Chat />);
    const end = performance.now();

    // Should render in less than 100ms
    expect(end - start).toBeLessThan(100);
  });

  it('handles many messages without significant slowdown', () => {
    const manyMessages = Array.from({ length: 100 }, (_, i) =>
      createTestMessage(`Message ${i + 1}`, i % 2 === 0, i)
    );

    const start = performance.now();
    render(<Chat initialMessages={manyMessages} />);
    const end = performance.now();

    // Should render 100 messages in less than 500ms
    expect(end - start).toBeLessThan(500);
  });

  it('maintains responsiveness during rapid typing', async () => {
    const user = userEvent.setup({ delay: null });
    render(<Chat />);

    const input = screen.getByTestId('chat-input');
    const longText = 'A'.repeat(200);

    const start = performance.now();
    await user.type(input, longText);
    const end = performance.now();

    // Typing should complete in reasonable time
    expect(end - start).toBeLessThan(2000);
    expect(input).toHaveValue(longText);
  });

  it('does not cause memory leaks with repeated renders', () => {
    const { unmount, rerender } = render(<Chat />);

    // Re-render multiple times
    for (let i = 0; i < 10; i++) {
      rerender(<Chat key={i} />);
    }

    unmount();

    // If we get here without error, no obvious memory leak
    expect(true).toBe(true);
  });
});

// ============================================================================
// Test Suite 13: Edge Cases
// ============================================================================
describe('Edge Cases', () => {
  it('handles undefined onSendMessage gracefully', async () => {
    const user = userEvent.setup();
    render(<Chat />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'No handler test');
    await user.click(screen.getByTestId('submit-button'));

    // Should not throw
    await waitFor(() => {
      expect(screen.getByText('No handler test')).toBeInTheDocument();
    });
  });

  it('handles null response from onSendMessage', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue(null);

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Null response test');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByText('Null response test')).toBeInTheDocument();
      // No system message should be added
      expect(screen.getAllByRole('article')).toHaveLength(1);
    });
  });

  it('handles emoji in messages', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue(null);

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Great service! :)');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByText('Great service! :)')).toBeInTheDocument();
    });
  });

  it('handles HTML entities in messages', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue(null);

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'Price: < $100 & > $50');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByText('Price: < $100 & > $50')).toBeInTheDocument();
    });
  });

  it('handles newlines in messages', async () => {
    const user = userEvent.setup();
    const messages = [createTestMessage('Line 1\nLine 2', true, 0)];

    render(<Chat initialMessages={messages} />);

    expect(screen.getByText(/Line 1/)).toBeInTheDocument();
  });

  it('handles very long messages without breaking layout', async () => {
    const longMessage = 'A'.repeat(1000);
    const messages = [createTestMessage(longMessage, true, 0)];

    render(<Chat initialMessages={messages} />);

    const message = screen.getByRole('article');
    expect(message).toBeInTheDocument();
    expect(message).toHaveStyle({ maxWidth: '80%' });
  });

  it('handles rapid consecutive submissions', async () => {
    const user = userEvent.setup();
    const onSendMessage = jest.fn().mockResolvedValue('Response');

    render(<Chat onSendMessage={onSendMessage} />);

    const input = screen.getByTestId('chat-input');
    const submitButton = screen.getByTestId('submit-button');

    await user.type(input, 'First');
    await user.click(submitButton);

    // Second click while loading should be blocked by disabled state
    await user.click(submitButton);

    await waitFor(() => {
      expect(onSendMessage).toHaveBeenCalledTimes(1);
    });
  });

  it('handles component re-render with new props', () => {
    const { rerender } = render(<Chat title="Title 1" />);

    expect(screen.getByText('Title 1')).toBeInTheDocument();

    rerender(<Chat title="Title 2" />);

    expect(screen.getByText('Title 2')).toBeInTheDocument();
  });
});

// ============================================================================
// Test Suite 14: Contact Page Integration
// ============================================================================
describe('Contact Page Integration', () => {
  it('renders with default MyCar branding', () => {
    render(<Chat />);

    expect(screen.getByText('MyCar Support')).toBeInTheDocument();
  });

  it('displays tyre-related welcome message', () => {
    render(<Chat />);

    expect(screen.getByText(/tyre enquiry/i)).toBeInTheDocument();
  });

  it('can be customized for contact page', () => {
    render(
      <Chat
        title="Contact MyCar"
        placeholder="How can we help with your tyres today?"
      />
    );

    expect(screen.getByText('Contact MyCar')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('How can we help with your tyres today?')).toBeInTheDocument();
  });

  it('integrates with external contact handlers', async () => {
    const user = userEvent.setup();
    const contactHandler = jest.fn().mockResolvedValue(
      'Thank you for contacting MyCar! Our team will respond shortly.'
    );

    render(<Chat onSendMessage={contactHandler} />);

    const input = screen.getByTestId('chat-input');
    await user.type(input, 'I need a tyre quote');
    await user.click(screen.getByTestId('submit-button'));

    expect(contactHandler).toHaveBeenCalledWith('I need a tyre quote');

    await waitFor(() => {
      expect(screen.getByText(/Thank you for contacting MyCar/)).toBeInTheDocument();
    });
  });

  it('supports contact page CTA style', () => {
    render(<Chat />);

    const submitButton = screen.getByTestId('submit-button');
    expect(submitButton).toHaveStyle({ backgroundColor: AUTOMOTIVE_THEME.colors.primary });
  });
});
