// Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Enhanced Visual Effects
function createParticles() {
    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'particles';
    document.body.appendChild(particlesContainer);

    for (let i = 0; i < 15; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // Random properties
        const size = Math.random() * 8 + 2;
        const posX = Math.random() * 100;
        const posY = Math.random() * 100;
        const delay = Math.random() * 5;
        const duration = Math.random() * 10 + 10;
        
        particle.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            left: ${posX}%;
            top: ${posY}%;
            animation-delay: ${delay}s;
            animation-duration: ${duration}s;
            background: rgba(255, 255, 255, ${Math.random() * 0.1 + 0.05});
        `;
        
        particlesContainer.appendChild(particle);
    }
}

// Enhanced field visualization
function createFieldVisualization(fieldData, boxPlan) {
    // Remove existing visualization if any
    const existingViz = document.querySelector('.field-visualization');
    if (existingViz) {
        existingViz.remove();
    }
    
    const visualization = document.createElement('div');
    visualization.className = 'field-visualization';
    visualization.innerHTML = `
        <h3>🎯 Field Visualization</h3>
        <div class="field-canvas" id="fieldCanvas"></div>
    `;
    
    document.getElementById('screen2').insertBefore(visualization, document.querySelector('.action-buttons'));
    
    // Simple canvas visualization
    setTimeout(() => {
        drawFieldVisualization(fieldData, boxPlan);
    }, 500);
}

function drawFieldVisualization(fieldData, boxPlan) {
    const canvas = document.getElementById('fieldCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;
    
    canvas.width = width;
    canvas.height = height;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Draw field background
    ctx.fillStyle = '#f0fdf4';
    ctx.fillRect(0, 0, width, height);
    
    // Draw boxes
    const boxWidth = width / boxPlan.totalBoxes;
    const lineHeight = height / boxPlan.linesPerBox;
    
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.3)';
    ctx.lineWidth = 1;
    
    // Draw vertical lines (boxes)
    for (let i = 0; i <= boxPlan.totalBoxes; i++) {
        ctx.beginPath();
        ctx.moveTo(i * boxWidth, 0);
        ctx.lineTo(i * boxWidth, height);
        ctx.stroke();
    }
    
    // Draw horizontal lines (planting lines)
    for (let i = 0; i <= boxPlan.linesPerBox; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * lineHeight);
        ctx.lineTo(width, i * lineHeight);
        ctx.stroke();
    }
    
    // Draw plants
    ctx.fillStyle = '#10B981';
    const plantSpacing = boxWidth / boxPlan.plantsPerLine;
    
    for (let box = 0; box < boxPlan.totalBoxes; box++) {
        for (let line = 0; line < boxPlan.linesPerBox; line++) {
            for (let plant = 0; plant < boxPlan.plantsPerLine; plant++) {
                const x = box * boxWidth + plant * plantSpacing + plantSpacing / 2;
                const y = line * lineHeight + lineHeight / 2;
                
                ctx.beginPath();
                ctx.arc(x, y, 2, 0, 2 * Math.PI);
                ctx.fill();
            }
        }
    }
    
    // Add labels
    ctx.fillStyle = '#047857';
    ctx.font = '12px Arial';
    ctx.fillText(`${boxPlan.totalBoxes} Boxes`, 10, 20);
    ctx.fillText(`${boxPlan.linesPerBox} Lines/Box`, 10, 40);
    ctx.fillText(`${boxPlan.plantsPerLine} Plants/Line`, 10, 60);
}

// Enhanced value animation with visual effects
function animateValueWithEffect(elementId, start, end, duration, suffix = '') {
    const element = document.getElementById(elementId);
    const card = element.closest('.metric-card');
    
    // Add pulse effect to the card
    card.style.animation = 'pulse-glow 0.5s ease';
    setTimeout(() => {
        card.style.animation = '';
    }, 500);
    
    let startTimestamp = null;
    
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const value = Math.floor(progress * (end - start) + start);
        element.textContent = value.toLocaleString() + suffix;
        
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    
    window.requestAnimationFrame(step);
}

// Enhanced notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelectorAll('.notification');
    existing.forEach(note => note.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification ${type === 'error' ? 'error' : type === 'success' ? 'success' : ''}`;
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 1.2rem;">
                ${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}
            </span>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.5s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 500);
        }
    }, 5000);
}

// Wait for the page to load
document.addEventListener('DOMContentLoaded', function() {
    console.log("🌾 Kisan Mitra App Loaded!");
    
    // Initialize enhanced visuals
    createParticles();
    
    // Add hover effects to all interactive elements
    const interactiveElements = document.querySelectorAll('button, .coordinate-card, .metric-card, .status-card');
    interactiveElements.forEach(element => {
        element.style.transition = 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    });
    
    // Initialize the app
    initializeApp();
});

function initializeApp() {
    // Get all elements
    const processBtn = document.getElementById('processField');
    const startBtn = document.getElementById('startPlanting');
    const backBtn = document.getElementById('goBack');
    const showMapBtn = document.getElementById('showFieldMap');
    
    // Event Listeners
    processBtn.addEventListener('click', processFieldData);
    startBtn.addEventListener('click', startPlantingProcess);
    backBtn.addEventListener('click', goBackToScreen1);
    showMapBtn.addEventListener('click', showFieldMap);
    
    // Add ripple effect to start button
    startBtn.addEventListener('click', createRipple);
    
    // Initialize WebSocket connection for real-time updates
    initializeWebSocket();
    
    console.log('🎨 Enhanced visuals initialized!');
}

// WebSocket for real-time communication
function initializeWebSocket() {
    const socket = io('http://localhost:5000');
    
    socket.on('connect', () => {
        console.log('🔌 Connected to backend server');
        showNotification('Connected to vehicle system', 'success');
    });
    
    socket.on('vehicle_status', (data) => {
        updateVehicleUI(data);
    });
    
    socket.on('job_progress', (data) => {
        updatePlantingProgress(data);
    });
    
    socket.on('job_completed', (data) => {
        showNotification(data.message, 'success');
        document.getElementById('progressText').textContent = '✅ Planting Complete!';
    });
    
    socket.on('disconnect', () => {
        console.log('❌ Disconnected from server');
        showNotification('Connection lost. Trying to reconnect...', 'error');
    });
}

async function processFieldData() {
    // Get all GPS inputs
    const gpsInputs = {
        topLeft: document.getElementById('topLeft').value.trim(),
        topRight: document.getElementById('topRight').value.trim(),
        bottomLeft: document.getElementById('bottomLeft').value.trim(),
        bottomRight: document.getElementById('bottomRight').value.trim()
    };
    
    let allFilled = true;
    
    // Check if all fields are filled
    for (const [position, value] of Object.entries(gpsInputs)) {
        if (value === '') {
            allFilled = false;
            // Add shake animation to empty field
            const input = document.getElementById(position);
            const card = input.closest('.coordinate-card');
            card.style.animation = 'shake 0.5s ease';
            setTimeout(() => {
                card.style.animation = '';
            }, 500);
        }
    }
    
    if (!allFilled) {
        showNotification('Please fill all GPS coordinates!', 'error');
        return;
    }
    
    // Show loading state
    const processBtn = document.getElementById('processField');
    processBtn.classList.add('loading');
    processBtn.disabled = true;
    
    try {
        console.log("🚀 Sending data to backend AI...");
        
        // Send to backend API
        const response = await fetch(`${API_BASE_URL}/process-field`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ coordinates: gpsInputs })
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Store field ID for later use
            window.currentFieldId = result.fieldId;
            window.currentAIData = result;
            
            // Update UI with backend AI results
            updateFieldSummary(result);
            
            // Switch to screen 2
            switchScreen('screen2');
            
            showNotification('🤖 AI analysis complete! Field optimized for planting.', 'success');
        } else {
            showNotification(`AI Processing Error: ${result.error}`, 'error');
        }
        
    } catch (error) {
        console.error('API Error:', error);
        showNotification('Failed to connect to backend server', 'error');
    } finally {
        // Reset process button
        processBtn.classList.remove('loading');
        processBtn.disabled = false;
    }
}

function updateFieldSummary(aiResult) {
    const fieldData = aiResult.fieldMetrics;
    const boxPlan = aiResult.boxPlan;
    const efficiency = aiResult.efficiency;
    
    // Add visual effects to metric updates
    const metrics = [
        { id: 'fieldWidth', value: fieldData.width, suffix: ' cm' },
        { id: 'fieldLength', value: fieldData.length, suffix: ' cm' },
        { id: 'fieldColumns', value: boxPlan.totalBoxes, suffix: ' boxes' },
        { id: 'fieldRows', value: boxPlan.linesPerBox, suffix: ' lines/box' },
        { id: 'totalSeedlings', value: boxPlan.totalPlants, suffix: ' seedlings' }
    ];
    
    metrics.forEach((metric, index) => {
        setTimeout(() => {
            animateValueWithEffect(metric.id, 0, metric.value, 1500, metric.suffix);
        }, index * 300);
    });
    
    // Update fixed values with animation
    setTimeout(() => {
        document.getElementById('vehicleWidth').textContent = boxPlan.vehicleWidth + ' cm';
        document.getElementById('lineSpacing').textContent = boxPlan.lineSpacing + ' cm';
        document.getElementById('plantSpacing').textContent = boxPlan.plantSpacing + ' cm';
    }, 1800);
    
    // Enhanced AI insights with typing effect
    const aiText = document.getElementById('aiText');
    aiText.textContent = '';
    
    const insights = [
        `🎯 Field Area: ${fieldData.area} sq meters`,
        `📦 ${boxPlan.totalBoxes} boxes (${boxPlan.boxWidth}cm each = vehicle width)`,
        `📐 ${boxPlan.linesPerBox} lines per box (${boxPlan.lineSpacing}cm spacing)`,
        `🌱 ${boxPlan.plantsPerLine} plants per line (${boxPlan.plantSpacing}cm spacing)`,
        `📊 Total: ${boxPlan.totalLines} lines × ${boxPlan.plantsPerLine} plants`,
        `⚡ ${boxPlan.gangOperations} gang planting operations`,
        `⏱️ Estimated time: ${boxPlan.estimatedTime} minutes`,
        `📈 Efficiency: ${efficiency.areaUtilization}% (${efficiency.efficiency})`
    ];
    
    let currentInsight = 0;
    
    function typeNextInsight() {
        if (currentInsight < insights.length) {
            typeWriter(aiText, insights[currentInsight], () => {
                currentInsight++;
                setTimeout(typeNextInsight, 800);
            });
        } else {
            // Create field visualization after insights are shown
            createFieldVisualization(fieldData, boxPlan);
        }
    }
    
    setTimeout(typeNextInsight, 2000);
}

async function startPlantingProcess() {
    if (!window.currentFieldId) {
        showNotification('No field data available. Please process field first.', 'error');
        return;
    }

    const startBtn = document.getElementById('startPlanting');
    
    try {
        startBtn.disabled = true;
        startBtn.innerHTML = 'Starting Planting...';
        
        // Send start command to backend
        const response = await fetch(`${API_BASE_URL}/start-planting`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                fieldId: window.currentFieldId,
                vehicleId: 'vehicle-001'
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            window.currentJobId = result.jobId;
            startBtn.innerHTML = '🚜 Planting in Progress...';
            
            showNotification('Planting job started! Vehicle is beginning operations.', 'success');
            
            // Start progress animation
            const progressFill = document.querySelector('.progress-fill');
            progressFill.classList.add('animated');
            
        } else {
            showNotification(`Failed to start planting: ${result.error}`, 'error');
            startBtn.disabled = false;
            startBtn.innerHTML = 'Start Planting';
        }
        
    } catch (error) {
        console.error('Error starting planting:', error);
        showNotification('Failed to connect to vehicle', 'error');
        startBtn.disabled = false;
        startBtn.innerHTML = 'Start Planting';
    }
}

function updateVehicleUI(vehicleData) {
    // Update battery level
    const batteryLevel = document.getElementById('batteryLevel');
    if (batteryLevel) {
        batteryLevel.style.width = vehicleData.batteryLevel + '%';
        batteryLevel.querySelector('.battery-text').textContent = vehicleData.batteryLevel + '%';
        
        // Change color based on battery level
        if (vehicleData.batteryLevel < 20) {
            batteryLevel.style.background = 'linear-gradient(90deg, #EF4444, #FCA5A5)';
        } else if (vehicleData.batteryLevel < 50) {
            batteryLevel.style.background = 'linear-gradient(90deg, #F59E0B, #FCD34D)';
        } else {
            batteryLevel.style.background = 'linear-gradient(90deg, #10B981, #34D399)';
        }
    }
}

function updatePlantingProgress(jobData) {
    const progressFill = document.querySelector('.progress-fill');
    const progressText = document.getElementById('progressText');
    
    if (progressFill && progressText) {
        progressFill.style.width = jobData.progress + '%';
        
        // Update progress text with box-based information
        if (window.currentAIData && window.currentAIData.boxPlan) {
            const boxPlan = window.currentAIData.boxPlan;
            const completedPlants = Math.round((jobData.progress / 100) * boxPlan.totalPlants);
            progressText.textContent = `Planting: ${jobData.progress}% (${completedPlants}/${boxPlan.totalPlants} seedlings)`;
        } else {
            progressText.textContent = `Planting: ${jobData.progress}% (${jobData.completedOperations}/${jobData.totalOperations} ops)`;
        }
        
        if (jobData.progress >= 100) {
            progressText.textContent = '✅ Planting Complete! 🎉';
            document.getElementById('startPlanting').innerHTML = 'Planting Complete';
        }
    }
}

function animateValue(elementId, start, end, duration, suffix = '') {
    const element = document.getElementById(elementId);
    let startTimestamp = null;
    
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const value = Math.floor(progress * (end - start) + start);
        element.textContent = value.toLocaleString() + suffix;
        
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    
    window.requestAnimationFrame(step);
}

function typeWriter(element, text, callback) {
    element.textContent = '';
    let i = 0;
    
    function type() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, 30);
        } else if (callback) {
            setTimeout(callback, 500);
        }
    }
    
    type();
}

function createRipple(event) {
    const button = event.currentTarget;
    const ripple = document.createElement('div');
    ripple.className = 'ripple-effect';
    
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    
    button.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

function switchScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.add('hidden');
    });
    document.getElementById(screenId).classList.remove('hidden');
    document.getElementById(screenId).style.animation = 'fadeInUp 0.5s ease';
}

function goBackToScreen1() {
    switchScreen('screen1');
    showNotification('Returned to field setup', 'info');
}

function showFieldMap() {
    if (window.currentAIData) {
        showNotification('Displaying AI-generated field map with planting pattern', 'info');
    } else {
        showNotification('Please process field data first to generate map', 'error');
    }
}

console.log('🎯 Enhanced Frontend JavaScript loaded successfully!');