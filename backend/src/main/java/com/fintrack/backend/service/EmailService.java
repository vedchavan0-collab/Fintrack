
package com.fintrack.backend.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPasswordResetOtp(String recipientEmail, String otp) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(recipientEmail);
        message.setSubject("FinTrack - Password Reset OTP");

        message.setText(
            "Hello,\n\n" +
            "We received a request to reset your FinTrack password.\n\n" +
            "Your password reset OTP is: " + otp + "\n\n" +
            "This OTP is valid for 5 minutes.\n\n" +
            "If you did not request this password reset, please ignore this email.\n\n" +
            "Regards,\n" +
            "FinTrack Team"
        );

        mailSender.send(message);
    }
}
