import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional
import logging
import secrets
from datetime import datetime, timedelta

from app.core.config import settings


class EmailService:
    def __init__(self):
        self.smtp_server = settings.SMTP_SERVER
        self.smtp_port = settings.SMTP_PORT
        self.username = settings.SMTP_USERNAME
        self.password = settings.SMTP_PASSWORD
        self.from_email = settings.EMAIL_FROM
        self.from_name = settings.EMAIL_FROM_NAME

    def send_verification_code(self, to_email: str, code: str, username: str) -> bool:
        """Send email verification code"""
        subject = "Verify Your Cloud Manager Account"
        html_content = f"""
        <html>
        <body>
            <h2>Welcome to Cloud Manager, {username}!</h2>
            <p>Your verification code is:</p>
            <h1 style="color: #007bff; font-size: 32px; letter-spacing: 5px;">{code}</h1>
            <p>This code will expire in 10 minutes.</p>
            <p>If you didn't request this, please ignore this email.</p>
            <br>
            <p>Best regards,<br>Cloud Manager Team</p>
        </body>
        </html>
        """

        return self._send_email(to_email, subject, html_content)

    def send_login_code(self, to_email: str, code: str, username: str) -> bool:
        """Send login verification code"""
        subject = "Your Cloud Manager Login Code"
        html_content = f"""
        <html>
        <body>
            <h2>Hello {username},</h2>
            <p>Your login verification code is:</p>
            <h1 style="color: #28a745; font-size: 32px; letter-spacing: 5px;">{code}</h1>
            <p>This code will expire in 10 minutes.</p>
            <p>If you didn't request this, please contact support immediately.</p>
            <br>
            <p>Best regards,<br>Cloud Manager Team</p>
        </body>
        </html>
        """

        return self._send_email(to_email, subject, html_content)

    def _send_email(self, to_email: str, subject: str, html_content: str) -> bool:
        """Send email using SMTP"""
        try:
            # Create message
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = f"{self.from_name} <{self.from_email}>"
            msg['To'] = to_email

            # Attach HTML content
            html_part = MIMEText(html_content, 'html')
            msg.attach(html_part)

            # Send email
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.starttls()
            if self.username and self.password:
                server.login(self.username, self.password)
            server.sendmail(self.from_email, to_email, msg.as_string())
            server.quit()

            logging.info(f"Email sent successfully to {to_email}")
            return True

        except Exception as e:
            logging.error(f"Failed to send email to {to_email}: {str(e)}")
            return False


# Global email service instance
email_service = EmailService()


def generate_verification_code(length: int = 6) -> str:
    """Generate a random verification code"""
    return ''.join(secrets.choice('0123456789') for _ in range(length))