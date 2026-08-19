import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Basic calculation endpoint
app.post('/api/calculate', (req, res) => {
  const data = req.body;
  // This is a placeholder for the actual deterministic calculation engine
  // that would normally be running here.
  
  // Basic mock output for testing
  const response = {
    status: 'success',
    receivedData: data,
    mockTotalEmissions: 185420,
    unit: 'tCO2e/yr',
    timestamp: new Date().toISOString()
  };

  res.json(response);
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'CarbonForge backend is running.' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
