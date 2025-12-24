const fs = require('fs');
const pdfModule = require('pdf-parse');

const run = async () => {
    try {
        const dataBuffer = fs.readFileSync('public/Biryani_Rush_Time_Ordering_System.pdf');
        // pdf-parse usually exports the function directly, but check
        const parser = typeof pdfModule === 'function' ? pdfModule : pdfModule.default;

        if (typeof parser !== 'function') {
            // Fallback for some versions
            if (pdfModule.pdftotext) {
                // specific logic? No, usually it's just the function
                console.log('PDF Module keys:', Object.keys(pdfModule));
            }
        }

        const data = await parser(dataBuffer);
        console.log("--- START PDF CONTENT ---");
        console.log(data.text);
        console.log("--- END PDF CONTENT ---");
    } catch (err) {
        console.error('Error details:', err);
    }
};

run();
