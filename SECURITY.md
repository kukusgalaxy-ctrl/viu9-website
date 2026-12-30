# Security Policy

## Reporting a Vulnerability
If you discover a security vulnerability in the VIU 9 storefront, please email **kukusgalaxy@gmail.com** with a brief description and steps to reproduce. We aim to respond within 48 hours. Please do not disclose security issues publicly before we have investigated and patched them.

## Current Security Posture (Demo Storefront)
- **No card data is collected or stored** on this site. Payment selections (`GPay`, `PhonePe`, `Paytm`, `UPI`, `Card`, `COD`) route through secure order confirmation until a PCI-DSS payment gateway (Razorpay / Cashfree) is connected.
- **Camera previews** on `/face-shape` run locally inside the browser and never upload video frames.
- **Dependencies** are monitored weekly via Dependabot and patched promptly (including Next.js security updates).
- **Security headers** (`HSTS`, `CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) are defined in `vercel.json` for dynamic hosting deployment.
- **Note on backend items:** Server-side authentication, GSTIN-verified B2B wholesale price gating, Row Level Security (RLS), private prescription photo storage, and webhook signature verification will be enforced once the backend (Supabase + Razorpay + Shiprocket) is connected.
