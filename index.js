const express = require('express');
const puppeteer = require('puppeteer');
const app = express();

app.use(express.json({ limit: '10mb' }));

app.post('/pdf', async (req, res) => {
    const { html } = req.body;
    if (!html) return res.status(400).send('Missing HTML content.');

    try {
        const browser = await puppeteer.launch({
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined
        });
        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: 'networkidle0' });
        const buffer = await page.pdf({ format: 'A4', printBackground: true });
        await browser.close();
        res.set('Content-Type', 'application/pdf');
        res.send(buffer);
    } catch (error) {
        console.error(error);
        res.status(500).send('PDF generation failed.');
    }
});

app.listen(3000, () => console.log('Listening on port 3000'));