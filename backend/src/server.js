import express from 'express';
import { computeCommission, findNearestTechnician } from './logic.js';

const app = express();
app.use(express.json());

const db = {
  commissionRule: { type: 'percentage', value: 15 },
  technicians: [
    {
      id: 'tech-1',
      name: 'Rahul',
      phone: '+911111111111',
      services: ['electrician', 'plumber'],
      serviceRadiusKm: 8,
      status: 'available',
      walletBalance: 0,
      location: { lat: 12.9716, lng: 77.5946 }
    },
    {
      id: 'tech-2',
      name: 'Asha',
      phone: '+912222222222',
      services: ['ac_repair'],
      serviceRadiusKm: 12,
      status: 'available',
      walletBalance: 0,
      location: { lat: 12.9352, lng: 77.6245 }
    }
  ],
  jobs: [],
  transactions: []
};

app.get('/health', (_req, res) => res.json({ ok: true }));

app.post('/admin/commission', (req, res) => {
  const { type, value } = req.body;
  if (!['fixed', 'percentage'].includes(type)) {
    return res.status(400).json({ error: 'type must be fixed or percentage' });
  }

  db.commissionRule = { type, value: Number(value) };
  return res.json({ commissionRule: db.commissionRule });
});

app.post('/customer/bookings', (req, res) => {
  const { customerId, serviceType, location, estimatedPrice } = req.body;

  const request = { serviceType, location };
  const ranked = findNearestTechnician({ request, technicians: db.technicians });

  if (!ranked.length) {
    return res.status(404).json({ error: 'No technician available in radius' });
  }

  const technician = ranked[0];
  const paymentBreakdown = computeCommission(Number(estimatedPrice), db.commissionRule);

  const job = {
    id: `job-${db.jobs.length + 1}`,
    customerId,
    technicianId: technician.id,
    serviceType,
    location,
    amount: paymentBreakdown.grossAmount,
    commission: paymentBreakdown.commission,
    netPayout: paymentBreakdown.netPayout,
    paymentStatus: 'paid_online',
    status: 'assigned'
  };

  db.jobs.push(job);
  db.transactions.push({
    id: `txn-${db.transactions.length + 1}`,
    jobId: job.id,
    gateway: 'razorpay',
    method: 'upi/card/netbanking',
    gross: job.amount,
    commission: job.commission,
    net: job.netPayout,
    state: 'captured'
  });

  technician.walletBalance += job.netPayout;
  technician.status = 'on_job';

  return res.status(201).json({
    job,
    technician,
    trackingEnabled: true,
    note: 'Commission deducted instantly and net credited to technician wallet'
  });
});

app.post('/provider/jobs/:jobId/complete', (req, res) => {
  const job = db.jobs.find((j) => j.id === req.params.jobId);
  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }

  job.status = 'completed';
  const tech = db.technicians.find((t) => t.id === job.technicianId);
  if (tech) {
    tech.status = 'available';
  }

  return res.json({ job, trackingEnabled: false });
});

app.get('/provider/:technicianId/wallet', (req, res) => {
  const tech = db.technicians.find((t) => t.id === req.params.technicianId);
  if (!tech) {
    return res.status(404).json({ error: 'Technician not found' });
  }

  const jobs = db.jobs.filter((j) => j.technicianId === tech.id);
  return res.json({
    technicianId: tech.id,
    walletBalance: Number(tech.walletBalance.toFixed(2)),
    jobs: jobs.map((j) => ({
      jobId: j.id,
      amount: j.amount,
      commission: j.commission,
      netPayout: j.netPayout,
      status: j.status
    }))
  });
});

app.get('/admin/dashboard', (_req, res) => {
  const gross = db.transactions.reduce((sum, t) => sum + t.gross, 0);
  const commission = db.transactions.reduce((sum, t) => sum + t.commission, 0);
  const activeJobs = db.jobs.filter((j) => j.status !== 'completed').length;

  return res.json({
    totalRevenue: Number(gross.toFixed(2)),
    totalCommission: Number(commission.toFixed(2)),
    activeJobs,
    commissionRule: db.commissionRule,
    technicians: db.technicians,
    payouts: db.transactions
  });
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`API running on :${port}`);
});
