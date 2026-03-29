import nodemailer from 'nodemailer'
import { getEnv } from '../env.js'

let transporter: nodemailer.Transporter | null = null

function getTransporter(): nodemailer.Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: getEnv('SMTP_HOST', 'smtp.qq.com'),
      port: parseInt(getEnv('SMTP_PORT', '465')),
      secure: true,
      auth: {
        user: getEnv('SMTP_USER', ''),
        pass: getEnv('SMTP_PASS', ''),
      },
    })
  }
  return transporter
}

/**
 * 发送验证码邮件
 */
export async function sendVerificationCode(email: string, code: string): Promise<boolean> {
  const smtpUser = getEnv('SMTP_USER', '')
  const smtpFrom = getEnv('SMTP_FROM', `"Claw 课堂游戏" <${smtpUser}>`)

  // 如果未配置邮箱，打印到控制台（开发模式）
  if (!smtpUser || smtpUser === 'your-email@qq.com') {
    console.log('📧 [DEV MODE] 验证码邮件:')
    console.log(`   收件人: ${email}`)
    console.log(`   验证码: ${code}`)
    console.log('   (未配置 SMTP，仅打印到控制台)')
    return true
  }

  try {
    await getTransporter().sendMail({
      from: smtpFrom,
      to: email,
      subject: 'Claw 课堂游戏 - 登录验证码',
      html: `
        <div style="max-width: 480px; margin: 0 auto; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
          <div style="background: linear-gradient(135deg, #3b82f6, #8b5cf6); padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px;">🎮 Claw 课堂游戏</h1>
          </div>
          <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 16px 16px;">
            <p style="color: #374151; font-size: 16px; margin-bottom: 20px;">您好，您正在登录 Claw 课堂游戏平台，验证码如下：</p>
            <div style="background: #f3f4f6; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 20px;">
              <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #3b82f6;">${code}</span>
            </div>
            <p style="color: #6b7280; font-size: 14px;">验证码 5 分钟内有效，请勿泄露给他人。</p>
            <p style="color: #9ca3af; font-size: 12px; margin-top: 20px;">如果这不是您的操作，请忽略此邮件。</p>
          </div>
        </div>
      `,
    })
    console.log(`📧 验证码已发送至 ${email}`)
    return true
  } catch (err) {
    console.error('📧 邮件发送失败:', err)
    return false
  }
}
