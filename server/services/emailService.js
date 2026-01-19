const nodemailer = require('nodemailer');

let transporter;

// Initialize Transporter (Development: Ethereal, Production: Real SMTP)
const initEmailService = async () => {
    if (process.env.NODE_ENV === 'production') {
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT,
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    } else {
        // Generate test SMTP service account from ethereal.email
        const testAccount = await nodemailer.createTestAccount();
        
        transporter = nodemailer.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            secure: false, // true for 465, false for other ports
            auth: {
                user: testAccount.user, // generated ethereal user
                pass: testAccount.pass, // generated ethereal password
            },
        });
        console.log('📧 Email Service: Using Ethereal Email for development.');
    }
};

// Initialize immediately (async wrapper)
initEmailService().catch(console.error);

const sendEmail = async (to, subject, html) => {
    if (!transporter) {
        await initEmailService();
    }

    try {
        const info = await transporter.sendMail({
            from: '"TaskFlow Manager" <no-reply@taskflow.com>',
            to,
            subject,
            html,
        });

        console.log(`📧 Email sent: ${info.messageId}`);
        // Preview only available when sending through an Ethereal account
        if (nodemailer.getTestMessageUrl(info)) {
            console.log(`📧 Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
        }
        return info;
    } catch (error) {
        console.error('❌ Error sending email:', error);
        return null;
    }
};

const sendTaskAssignmentEmail = async (user, task, assignerName = 'A Project Manager') => {
    const subject = `New Task Assignment: ${task.title}`;
    const html = `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
            <h2 style="color: #2563eb;">You have a new task!</h2>
            <p>Hi <strong>${user.username}</strong>,</p>
            <p><strong>${assignerName}</strong> has assigned you to the following task:</p>
            <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <h3 style="margin: 0 0 10px 0;">${task.title}</h3>
                <p style="margin: 0;">Priority: <span style="font-weight: bold; color: ${task.priority === 'High' ? '#ef4444' : '#3b82f6'}">${task.priority}</span></p>
                ${task.dueDate ? `<p style="margin: 5px 0 0 0;">Due Date: ${new Date(task.dueDate).toLocaleDateString()}</p>` : ''}
            </div>
            <p>Log in to TaskFlow to view details and start working.</p>
            <a href="http://localhost:5173/tasks" style="display: inline-block; background-color: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View Task</a>
        </div>
    `;
    return sendEmail(user.email, subject, html);
};

const sendProjectInvitationEmail = async (user, project, inviterName = 'Project Owner') => {
    const subject = `Invitation to Project: ${project.name}`;
    const html = `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
            <h2 style="color: #10b981;">You've been added to a project!</h2>
            <p>Hi <strong>${user.username}</strong>,</p>
            <p><strong>${inviterName}</strong> has added you to the project <strong>${project.name}</strong>.</p>
            <p>Start collaborating with your team now.</p>
            <a href="http://localhost:5173/projects" style="display: inline-block; background-color: #10b981; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View Project</a>
        </div>
    `;
    return sendEmail(user.email, subject, html);
};

module.exports = {
    sendTaskAssignmentEmail,
    sendProjectInvitationEmail
};
