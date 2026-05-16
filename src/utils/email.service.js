class EmailService {
  async sendEventRegistrationEmail({ to, eventTitle }) {
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(`[EMAIL] Registration confirmation sent to ${to} for event: ${eventTitle}`);
        resolve({ success: true });
      }, 300);
    });
  }
}

module.exports = new EmailService();
