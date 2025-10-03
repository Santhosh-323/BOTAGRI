const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// REAL WORKING AI ENGINE
class FieldAI {
    constructor() {
        this.vehicleWidth = 0.80; // 80cm vehicle width
        this.lineSpacing = 0.25; // 25cm between lines
        this.plantSpacing = 0.20; // 20cm between plants
        this.earthRadius = 6371000; // meters
    }

    // Calculate distance between two GPS points using Haversine formula
    calculateDistance(lat1, lon1, lat2, lon2) {
        const toRadians = (degrees) => degrees * (Math.PI / 180);
        
        const φ1 = toRadians(lat1);
        const φ2 = toRadians(lat2);
        const Δφ = toRadians(lat2 - lat1);
        const Δλ = toRadians(lon2 - lon1);

        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                 Math.cos(φ1) * Math.cos(φ2) *
                 Math.sin(Δλ/2) * Math.sin(Δλ/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

        return this.earthRadius * c;
    }

    parseCoordinates(gpsCoordinates) {
        const coordinates = {};
        for (const [position, coordString] of Object.entries(gpsCoordinates)) {
            console.log(`📝 Parsing ${position}: ${coordString}`);
            const [lat, lon] = coordString.split(',').map(coord => parseFloat(coord.trim()));
            coordinates[position] = { lat, lon };
            
            // Validate parsing
            if (isNaN(lat) || isNaN(lon)) {
                throw new Error(`Invalid coordinates for ${position}: ${coordString}`);
            }
        }
        return coordinates;
    }

    calculateFieldMetrics(coordinates) {
        console.log('📍 Calculating field dimensions from GPS coordinates...');
        
        const topLeft = coordinates.topLeft;
        const topRight = coordinates.topRight;
        const bottomLeft = coordinates.bottomLeft;
        const bottomRight = coordinates.bottomRight;

        // Calculate all distances
        const topEdge = this.calculateDistance(topLeft.lat, topLeft.lon, topRight.lat, topRight.lon);
        const bottomEdge = this.calculateDistance(bottomLeft.lat, bottomLeft.lon, bottomRight.lat, bottomRight.lon);
        const leftEdge = this.calculateDistance(topLeft.lat, topLeft.lon, bottomLeft.lat, bottomLeft.lon);
        const rightEdge = this.calculateDistance(topRight.lat, topRight.lon, bottomRight.lat, bottomRight.lon);

        // Calculate averages
        const avgWidth = (topEdge + bottomEdge) / 2;
        const avgLength = (leftEdge + rightEdge) / 2;
        const area = avgWidth * avgLength;

        console.log(`📏 Field Dimensions:`);
        console.log(`   Width: ${avgWidth.toFixed(2)}m (${Math.round(avgWidth * 100)}cm)`);
        console.log(`   Length: ${avgLength.toFixed(2)}m (${Math.round(avgLength * 100)}cm)`);
        console.log(`   Area: ${area.toFixed(2)}m²`);

        return {
            width: Math.round(avgWidth * 100),
            length: Math.round(avgLength * 100),
            area: Math.round(area),
            avgWidth: avgWidth,
            avgLength: avgLength,
            perimeter: Math.round((topEdge + bottomEdge + leftEdge + rightEdge) * 100)
        };
    }

    generateBoxBasedPlan(fieldMetrics) {
        const fieldWidth = fieldMetrics.avgWidth; // meters
        const fieldLength = fieldMetrics.avgLength; // meters

        console.log('🚜 Generating box-based planting plan...');
        console.log(`   Input: ${fieldWidth.toFixed(2)}m width × ${fieldLength.toFixed(2)}m length`);

        // STEP 1: Divide field length into boxes (80cm vehicle width)
        const totalBoxes = Math.max(1, Math.floor(fieldLength / this.vehicleWidth));
        const actualBoxWidth = fieldLength / totalBoxes;

        // STEP 2: Divide box length (field width) into lines (25cm spacing)
        const linesPerBox = Math.max(1, Math.floor(fieldWidth / this.lineSpacing));

        // STEP 3: Calculate plants per line in each box
        const plantsPerLine = Math.max(1, Math.floor(actualBoxWidth / this.plantSpacing));

        // STEP 4: Calculate totals
        const totalLines = totalBoxes * linesPerBox;
        const totalPlants = totalLines * plantsPerLine;
        const gangOperations = Math.ceil(totalPlants / 4);

        // STEP 5: Calculate time
        const estimatedTime = this.calculatePlantingTime(totalBoxes, linesPerBox, gangOperations);

        console.log('📦 Planting Plan Results:');
        console.log(`   Boxes: ${totalBoxes} (${actualBoxWidth.toFixed(2)}m each)`);
        console.log(`   Lines per Box: ${linesPerBox}`);
        console.log(`   Plants per Line: ${plantsPerLine}`);
        console.log(`   Total Plants: ${totalPlants}`);
        console.log(`   Gang Operations: ${gangOperations}`);
        console.log(`   Estimated Time: ${estimatedTime} minutes`);

        return {
            totalBoxes: totalBoxes,
            linesPerBox: linesPerBox,
            plantsPerLine: plantsPerLine,
            totalPlants: totalPlants,
            gangOperations: gangOperations,
            estimatedTime: estimatedTime,
            boxWidth: Math.round(actualBoxWidth * 100),
            boxLength: Math.round(fieldWidth * 100),
            vehicleWidth: 80,
            lineSpacing: 25,
            plantSpacing: 20
        };
    }

    calculatePlantingTime(totalBoxes, linesPerBox, gangOperations) {
        const timePerOperation = 6; // seconds per 4 seedlings
        const timeBetweenLines = 3; // seconds
        const timeBetweenBoxes = 15; // seconds
        const setupTime = 120; // seconds

        const totalSeconds = (gangOperations * timePerOperation) +
                           (totalBoxes * linesPerBox * timeBetweenLines) +
                           (totalBoxes * timeBetweenBoxes) +
                           setupTime;

        return Math.ceil(totalSeconds / 60);
    }

    calculateEfficiency(fieldMetrics, boxPlan) {
        const area = fieldMetrics.area;
        const totalPlants = boxPlan.totalPlants;

        const maxPossiblePlants = Math.floor(area / (0.2 * 0.2));
        const utilization = Math.min(95, (totalPlants / maxPossiblePlants) * 100);
        const density = totalPlants / area;

        let efficiency = 'Good';
        if (utilization > 80) efficiency = 'Excellent';
        if (utilization < 60) efficiency = 'Fair';

        return {
            areaUtilization: Math.round(utilization),
            efficiencyScore: Math.min(100, Math.round(utilization * 0.8 + 20)),
            plantingDensity: Math.round(density * 100) / 100,
            coverage: `${Math.round(utilization)}% field utilization`,
            efficiency: efficiency,
            theoreticalMax: maxPossiblePlants
        };
    }

    processField(gpsCoordinates) {
        try {
            console.log('🤖 STARTING AI PROCESSING...');
            console.log('Input coordinates:', gpsCoordinates);

            // Validate input
            if (!gpsCoordinates.topLeft || !gpsCoordinates.topRight || 
                !gpsCoordinates.bottomLeft || !gpsCoordinates.bottomRight) {
                throw new Error('Missing coordinates. All four corners are required.');
            }

            // Parse coordinates
            const coordinates = this.parseCoordinates(gpsCoordinates);
            console.log('✅ Coordinates parsed successfully');

            // Calculate field metrics
            const fieldMetrics = this.calculateFieldMetrics(coordinates);
            
            // Generate planting plan
            const boxPlan = this.generateBoxBasedPlan(fieldMetrics);
            
            // Calculate efficiency
            const efficiency = this.calculateEfficiency(fieldMetrics, boxPlan);

            console.log('✅ AI PROCESSING COMPLETED SUCCESSFULLY');

            return {
                success: true,
                fieldMetrics: fieldMetrics,
                boxPlan: boxPlan,
                efficiency: efficiency,
                message: 'Field processed successfully with real AI calculations!'
            };

        } catch (error) {
            console.error('❌ AI PROCESSING FAILED:', error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }
}

// Initialize AI
const fieldAI = new FieldAI();

// Database simulation
let fields = [];
let vehicles = [
    { id: 'vehicle-001', name: 'Kissan Dining', status: 'idle', batteryLevel: 95, currentJob: null }
];
let jobs = [];

// API Routes

// Test endpoint
app.get('/api/test', (req, res) => {
    console.log('✅ Test endpoint called');
    res.json({ 
        status: 'success', 
        message: 'Backend is running!',
        timestamp: new Date().toISOString(),
        ai: 'Active'
    });
});

// Process field endpoint
app.post('/api/process-field', (req, res) => {
    console.log('\n=== NEW FIELD PROCESSING REQUEST ===');
    
    try {
        const { coordinates } = req.body;
        
        if (!coordinates) {
            return res.status(400).json({ 
                success: false, 
                error: 'No coordinates provided in request body' 
            });
        }

        console.log('📍 Received coordinates for processing');
        
        // Process with AI
        const aiResult = fieldAI.processField(coordinates);
        
        if (!aiResult.success) {
            return res.status(400).json(aiResult);
        }

        // Store field data
        const fieldId = uuidv4();
        fields.push({
            id: fieldId,
            coordinates: coordinates,
            metrics: aiResult.fieldMetrics,
            boxPlan: aiResult.boxPlan,
            efficiency: aiResult.efficiency,
            status: 'processed',
            createdAt: new Date().toISOString()
        });

        console.log('✅ Field stored with ID:', fieldId);

        // Send response
        res.json({
            success: true,
            fieldId: fieldId,
            fieldMetrics: aiResult.fieldMetrics,
            boxPlan: aiResult.boxPlan,
            efficiency: aiResult.efficiency,
            message: aiResult.message
        });

    } catch (error) {
        console.error('❌ Server error:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Internal server error: ' + error.message 
        });
    }
});

// Start planting endpoint
app.post('/api/start-planting', (req, res) => {
    try {
        const { fieldId, vehicleId = 'vehicle-001' } = req.body;

        if (!fieldId) {
            return res.status(400).json({ error: 'Field ID is required' });
        }

        // Find field
        const field = fields.find(f => f.id === fieldId);
        if (!field) {
            return res.status(404).json({ error: 'Field not found' });
        }

        const boxPlan = field.boxPlan;
        
        // Create job
        const jobId = uuidv4();
        const job = {
            id: jobId,
            fieldId: fieldId,
            vehicleId: vehicleId,
            status: 'active',
            progress: 0,
            totalOperations: boxPlan.gangOperations,
            completedOperations: 0,
            startTime: new Date().toISOString(),
            endTime: null
        };
        
        jobs.push(job);
        
        // Update vehicle
        const vehicle = vehicles.find(v => v.id === vehicleId);
        if (vehicle) {
            vehicle.status = 'busy';
            vehicle.currentJob = jobId;
        }

        // Broadcast via WebSocket
        io.emit('job_started', {
            jobId: jobId,
            fieldId: fieldId,
            vehicleId: vehicleId,
            boxPlan: boxPlan,
            message: `Started planting ${boxPlan.totalPlants} seedlings`
        });
        
        res.json({
            success: true,
            jobId: jobId,
            message: 'Planting job started successfully',
            totalOperations: boxPlan.gangOperations,
            estimatedTime: boxPlan.estimatedTime,
            totalSeedlings: boxPlan.totalPlants
        });

    } catch (error) {
        console.error('Error starting planting:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get job status
app.get('/api/job/:jobId', (req, res) => {
    const { jobId } = req.params;
    
    const job = jobs.find(j => j.id === jobId);
    if (!job) {
        return res.status(404).json({ error: 'Job not found' });
    }
    
    res.json({
        jobId: job.id,
        status: job.status,
        progress: job.progress,
        completedOperations: job.completedOperations,
        totalOperations: job.totalOperations,
        startTime: job.startTime,
        endTime: job.endTime
    });
});

// Vehicle status update
app.post('/api/vehicle/status', (req, res) => {
    try {
        const { vehicleId, batteryLevel, status } = req.body;
        
        console.log(`🚗 Vehicle ${vehicleId} update:`, { batteryLevel, status });
        
        const vehicle = vehicles.find(v => v.id === vehicleId);
        if (vehicle) {
            vehicle.status = status;
            vehicle.batteryLevel = batteryLevel;
            vehicle.lastSeen = new Date().toISOString();
        }
        
        io.emit('vehicle_status', {
            vehicleId: vehicleId,
            batteryLevel: batteryLevel,
            status: status,
            timestamp: new Date().toISOString()
        });
        
        res.json({ success: true, message: 'Vehicle status updated' });
        
    } catch (error) {
        console.error('Error updating vehicle status:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Operation complete
app.post('/api/job/operation-complete', (req, res) => {
    try {
        const { jobId, vehicleId } = req.body;
        
        const job = jobs.find(j => j.id === jobId);
        if (!job) {
            return res.status(404).json({ error: 'Job not found' });
        }
        
        job.completedOperations = (job.completedOperations || 0) + 1;
        job.progress = Math.round((job.completedOperations / job.totalOperations) * 100);
        
        const newStatus = job.progress >= 100 ? 'completed' : 'active';
        job.status = newStatus;
        
        io.emit('job_progress', {
            jobId: jobId,
            progress: job.progress,
            completedOperations: job.completedOperations,
            totalOperations: job.totalOperations,
            status: newStatus
        });
        
        if (job.progress >= 100) {
            const vehicle = vehicles.find(v => v.id === vehicleId);
            if (vehicle) {
                vehicle.status = 'idle';
                vehicle.currentJob = null;
            }
            
            io.emit('job_completed', {
                jobId: jobId,
                message: 'Planting completed successfully!'
            });
        }
        
        res.json({ 
            success: true, 
            progress: job.progress
        });
        
    } catch (error) {
        console.error('Error updating operation:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get field history
app.get('/api/fields', (req, res) => {
    res.json(fields.slice(-10).reverse());
});

// WebSocket connection
io.on('connection', (socket) => {
    console.log('🔌 Client connected:', socket.id);
    
    const vehicle = vehicles.find(v => v.id === 'vehicle-001');
    if (vehicle) {
        socket.emit('vehicle_status', {
            vehicleId: vehicle.id,
            batteryLevel: vehicle.batteryLevel,
            status: vehicle.status,
            timestamp: new Date().toISOString()
        });
    }
    
    socket.on('disconnect', () => {
        console.log('❌ Client disconnected:', socket.id);
    });
});

// Start server
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log('\n🎉 🎉 🎉 KISAN MITRA BACKEND STARTED 🎉 🎉 🎉');
    console.log('=========================================');
    console.log(`📍 Server running on: http://localhost:${PORT}`);
    console.log(`🔗 API Base: http://localhost:${PORT}/api`);
    console.log(`📱 Frontend: http://localhost:${PORT}`);
    console.log('🤖 AI Engine: ACTIVE AND READY');
    console.log('📍 GPS Processing: ENABLED');
    console.log('=========================================');
    console.log('✅ Backend is ready to process fields!');
    console.log('✅ Test with different GPS coordinates');
    console.log('✅ Real AI calculations will be shown in console');
    console.log('');
});