const https = require('https');

module.exports = async (req, res) => {
    // Cho phép CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=1800, stale-while-revalidate=60');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    const { symbol = 'GC=F' } = req.query;
    
    // Cấu hình URL Yahoo Finance
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=30d`;

    const options = {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Accept': 'application/json'
        }
    };

    https.get(url, options, (yahooRes) => {
        let rawData = '';

        yahooRes.on('data', (chunk) => {
            rawData += chunk;
        });

        yahooRes.on('end', () => {
            try {
                // Kiểm tra xem dữ liệu trả về có phải là JSON hợp lệ không
                const parsedData = JSON.parse(rawData);
                res.status(200).json(parsedData);
            } catch (e) {
                res.status(500).json({ 
                    error: 'Failed to parse data from Yahoo Finance',
                    details: e.message,
                    raw: rawData.substring(0, 200)
                });
            }
        });
    }).on('error', (err) => {
        res.status(500).json({ 
            error: 'Failed to fetch data from Yahoo Finance', 
            details: err.message 
        });
    });
};
