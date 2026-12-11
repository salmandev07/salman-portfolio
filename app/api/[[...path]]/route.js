import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const revalidate = 3600

const GITHUB_USERNAME = 'salmandev07'

const json = (data, status = 200) => NextResponse.json(data, { status })

const getGithubHeaders = () => {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'salman-portfolio',
    'X-GitHub-Api-Version': '2022-11-28',
  }

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }

  return headers
}

export async function GET(request, { params }) {
  const path = (await params)?.path || []
  const route = path.join('/')

  if (route === '' || route === 'health') {
    return json({ status: 'ok', service: 'salman-portfolio' })
  }

  if (route === 'github/profile') {
    try {
      const headers = getGithubHeaders()

      const [userResponse, reposResponse] = await Promise.all([
        fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
          headers,
          next: { revalidate: 3600 },
        }),
        fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`, {
          headers,
          next: { revalidate: 3600 },
        }),
      ])

      if (!userResponse.ok || !reposResponse.ok) {
        throw new Error('GitHub API request failed')
      }

      const [user, repos] = await Promise.all([userResponse.json(), reposResponse.json()])

      return json({
        user: {
          login: user.login,
          public_repos: user.public_repos,
          followers: user.followers,
        },
        repos: Array.isArray(repos)
          ? repos.map((repo) => ({
              id: repo.id,
              name: repo.name,
              description: repo.description,
              language: repo.language,
              stargazers_count: repo.stargazers_count,
              html_url: repo.html_url,
            }))
          : [],
      })
    } catch {
      return json({ error: 'Unable to load GitHub profile' }, 502)
    }
  }

  if (route === 'github/contributions') {
    if (!process.env.GITHUB_TOKEN) {
      return json({ error: 'GitHub token is not configured' }, 503)
    }

    try {
      const now = new Date()
      const from = new Date(now)
      from.setDate(from.getDate() - 367)

      const query = `
        query {
          user(login: "${GITHUB_USERNAME}") {
            contributionsCollection(
              from: "${from.toISOString()}"
              to: "${now.toISOString()}"
            ) {
              contributionCalendar {
                totalContributions
                weeks {
                  contributionDays {
                    contributionCount
                    contributionLevel
                    date
                  }
                }
              }
            }
          }
        }
      `

      const response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: {
          ...getGithubHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query }),
        next: { revalidate: 3600 },
      })

      const result = await response.json()

      if (!response.ok || result.errors) {
        throw new Error(result.errors?.[0]?.message || 'GitHub API error')
      }

      const calendar = result?.data?.user?.contributionsCollection?.contributionCalendar

      if (!calendar) {
        throw new Error('Contribution calendar not found')
      }

      return json({
        username: GITHUB_USERNAME,
        total: calendar.totalContributions,
        weeks: calendar.weeks,
      })
    } catch {
      return json({ error: 'Unable to load GitHub contributions' }, 502)
    }
  }

  return json({ error: 'Not found' }, 404)
}

export async function POST(request, { params }) {
  const path = (await params)?.path || []
  const route = path.join('/')

  if (route !== 'contact') {
    return json({ error: 'Not found' }, 404)
  }

  try {
    const body = await request.json().catch(() => null)
    const name = String(body?.name || '').trim()
    const email = String(body?.email || '').trim()
    const message = String(body?.message || '').trim()

    if (!name || !email || !message) {
      return json({ error: 'Missing required fields' }, 400)
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: 'Invalid email address' }, 400)
    }

    if (name.length > 100 || email.length > 254 || message.length > 5000) {
      return json({ error: 'Input is too long' }, 400)
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return json({ error: 'Email service is not configured' }, 503)
    }

    const nodemailer = (await import('nodemailer')).default
    const escapeHtml = (value) =>
      value.replace(/[&<>"']/g, (char) => {
        const entities = {
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        }
        return entities[char]
      })

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    })

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_TO || 'salmandevxofficial@gmail.com',
      replyTo: email,
      subject: `Portfolio message from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;background:#111;border-radius:12px;color:#fff;">
          <h2 style="color:#10b981;">New Portfolio Message</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <hr style="border-color:#333;">
          <p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>
        </div>
      `,
    })

    return json({ success: true })
  } catch (error) {
    console.error('Contact form error:', error)
    return json({ error: 'Unable to send message' }, 500)
  }
}
