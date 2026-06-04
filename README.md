# Incognito

> **Archived Experiment:** This project was an exploratory experiment for understanding the data broker removal space and testing automation tools (Playwright, Prisma, Commander.js). It is not fully functional, but serves as a useful reference architecture for building local-first CLI automation. If you (or an AI agent) are picking this back up, review the architecture in `IMPLEMENTATION.md` and the original roadmap in `PLAN.md`.

**Incognito** is a local-first command-line tool that helps you take back your privacy by automating the removal of your personal information from the web.

## Why Incognito?
Most data removal services cost $100-$200 per year and require you to upload your sensitive ID documents to their servers. **Incognito** runs entirely on your own computer. Your names, emails, and phone numbers never leave your machine except to be sent directly to the data brokers for removal.

## Features
- **Discovery:** Scan popular "people search" sites to see what they know about you.
- **Automation:** Automatically fills out opt-out forms and sends legal deletion requests (CCPA/GDPR).
- **Timeline:** Track the status of every request and see when your data is expected to be gone.
- **Local Storage:** Everything is stored in a local database on your computer.

## Important: Name Collisions & Privacy Trade-offs
When using Incognito, it is important to understand how "People Search" sites handle common names:

- **Targeted Removal:** If many people share your name, brokers will not simply delete all of them. To remove *your* data, you must identify the specific record (via the `--verify` flag) that matches your details (Age, City, Relatives).
- **Acknowledge & Provide:** By requesting a removal, you are essentially acknowledging to the broker that the record is yours. In some cases, brokers may require additional information (like a partial SSN or photo ID) to verify your identity before they process the deletion.
- **The Trade-off:** Providing information to a data broker to get it removed is a privacy trade-off. Incognito helps manage this process locally, but you should only provide the minimum information necessary to satisfy the broker's verification requirements.

## Quick Start
1. **Install:**
   ```bash
   npm install
   ```
2. **Initialize:**
   ```bash
   npm run build
   npx prisma generate
   npx prisma migrate dev
   npx prisma db seed
   ```
3. **Scan:**
   ```bash
   npm run incognito -- scan --name "Your Name" --email "your@email.com"
   ```
4. **Remove:**
   ```bash
   npm run incognito -- remove
   ```
5. **Check Status:**
   ```bash
   npm run incognito -- status
   ```

## Requirements
- Node.js v20 or higher.
- A basic understanding of the command line.

## Privacy Policy
Incognito is open-source. We do not collect, store, or sell your data. All information provided to the CLI is stored in a local SQLite database (`dev.db`) in the project folder.
