// Video Cloner JavaScript Implementation
class VideoCloner {
    constructor() {
        this.originalVideo = null;
        this.videoFile = null;
        this.clones = [];
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // File input handling
        const videoInput = document.getElementById('videoInput');
        const uploadArea = document.getElementById('uploadArea');

        videoInput.addEventListener('change', (e) => this.handleFileSelect(e));

        // Drag and drop functionality
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0 && files[0].type.startsWith('video/')) {
                this.loadVideo(files[0]);
            }
        });

        // Clone button
        const cloneBtn = document.getElementById('cloneBtn');
        cloneBtn.addEventListener('click', () => this.cloneVideo());

        // Download button
        const downloadBtn = document.getElementById('downloadBtn');
        downloadBtn.addEventListener('click', () => this.downloadAllClones());
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file && file.type.startsWith('video/')) {
            this.loadVideo(file);
        } else {
            alert('Please select a valid video file.');
        }
    }

    loadVideo(file) {
        this.videoFile = file;
        const url = URL.createObjectURL(file);
        
        const originalVideo = document.getElementById('originalVideo');
        originalVideo.src = url;
        
        // Show video section
        document.getElementById('videoSection').style.display = 'block';
        document.getElementById('videoSection').classList.add('fade-in');

        // Display video information
        this.displayVideoInfo(file);
    }

    displayVideoInfo(file) {
        const info = document.getElementById('originalInfo');
        const fileSize = (file.size / (1024 * 1024)).toFixed(2);
        
        info.innerHTML = `
            <strong>File Information:</strong><br>
            📁 Name: ${file.name}<br>
            📏 Size: ${fileSize} MB<br>
            🎬 Type: ${file.type}<br>
            📅 Modified: ${new Date(file.lastModified).toLocaleDateString()}
        `;
    }

    async cloneVideo() {
        const cloneCount = parseInt(document.getElementById('cloneCount').value);
        const cloneType = document.querySelector('input[name="cloneType"]:checked').value;
        const playbackSpeed = parseFloat(document.getElementById('playbackSpeed').value);

        // Show progress
        this.showProgress();

        try {
            this.clones = [];
            
            for (let i = 0; i < cloneCount; i++) {
                this.updateProgress((i / cloneCount) * 100, `Creating clone ${i + 1} of ${cloneCount}...`);
                
                const clone = await this.createClone(cloneType, playbackSpeed, i + 1);
                this.clones.push(clone);
                
                // Small delay for visual feedback
                await new Promise(resolve => setTimeout(resolve, 500));
            }

            this.updateProgress(100, 'Cloning complete!');
            setTimeout(() => {
                this.hideProgress();
                this.displayClones();
            }, 1000);

        } catch (error) {
            console.error('Error cloning video:', error);
            this.hideProgress();
            alert('Error occurred while cloning video. Please try again.');
        }
    }

    async createClone(cloneType, playbackSpeed, cloneNumber) {
        const originalVideo = document.getElementById('originalVideo');
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Set canvas dimensions based on video
        canvas.width = originalVideo.videoWidth || 640;
        canvas.height = originalVideo.videoHeight || 360;

        return new Promise((resolve) => {
            const cloneVideo = document.createElement('video');
            const url = URL.createObjectURL(this.videoFile);
            
            cloneVideo.src = url;
            cloneVideo.controls = true;
            cloneVideo.style.filter = this.getFilterForCloneType(cloneType);
            cloneVideo.playbackRate = playbackSpeed;
            
            // Add unique properties for identification
            cloneVideo.dataset.cloneType = cloneType;
            cloneVideo.dataset.cloneNumber = cloneNumber;
            cloneVideo.dataset.playbackSpeed = playbackSpeed;

            resolve({
                element: cloneVideo,
                type: cloneType,
                number: cloneNumber,
                speed: playbackSpeed,
                url: url
            });
        });
    }

    getFilterForCloneType(cloneType) {
        switch (cloneType) {
            case 'grayscale':
                return 'grayscale(100%)';
            case 'reversed':
                return 'hue-rotate(180deg)';
            case 'mirrored':
                return 'scaleX(-1)';
            case 'exact':
            default:
                return 'none';
        }
    }

    displayClones() {
        const clonesGrid = document.getElementById('clonesGrid');
        const clonesSection = document.getElementById('clonesSection');
        
        clonesGrid.innerHTML = '';

        this.clones.forEach((clone, index) => {
            const cloneItem = document.createElement('div');
            cloneItem.className = 'clone-item fade-in';
            
            const typeDescription = this.getCloneTypeDescription(clone.type);
            
            cloneItem.innerHTML = `
                <h4>Clone ${clone.number} - ${typeDescription}</h4>
                <div class="clone-info">
                    Speed: ${clone.speed}x | Type: ${clone.type}
                </div>
                <br>
                <button class="clone-download" onclick="videoCloner.downloadClone(${index})">
                    Download Clone ${clone.number}
                </button>
            `;
            
            // Insert video element
            cloneItem.insertBefore(clone.element, cloneItem.lastElementChild);
            clonesGrid.appendChild(cloneItem);
        });

        // Show clones section and download button
        clonesSection.style.display = 'block';
        clonesSection.classList.add('fade-in');
        document.getElementById('downloadBtn').style.display = 'inline-block';
    }

    getCloneTypeDescription(type) {
        switch (type) {
            case 'exact':
                return 'Exact Copy';
            case 'reversed':
                return 'Color Inverted';
            case 'mirrored':
                return 'Horizontally Mirrored';
            case 'grayscale':
                return 'Grayscale';
            default:
                return 'Modified';
        }
    }

    downloadClone(index) {
        const clone = this.clones[index];
        if (clone) {
            const link = document.createElement('a');
            link.href = clone.url;
            link.download = `video_clone_${clone.number}_${clone.type}.${this.getFileExtension()}`;
            link.click();
        }
    }

    downloadAllClones() {
        this.clones.forEach((clone, index) => {
            setTimeout(() => {
                this.downloadClone(index);
            }, index * 1000); // Stagger downloads by 1 second
        });
    }

    getFileExtension() {
        if (this.videoFile) {
            const fileName = this.videoFile.name;
            return fileName.split('.').pop() || 'mp4';
        }
        return 'mp4';
    }

    showProgress() {
        document.getElementById('progressSection').style.display = 'block';
        document.getElementById('progressSection').classList.add('fade-in');
    }

    updateProgress(percentage, text) {
        document.getElementById('progressFill').style.width = percentage + '%';
        document.getElementById('progressText').textContent = text;
    }

    hideProgress() {
        document.getElementById('progressSection').style.display = 'none';
    }
}

// Advanced video processing utilities
class VideoProcessor {
    static async captureFrame(video, time = 0) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            
            video.currentTime = time;
            video.addEventListener('seeked', function onSeeked() {
                video.removeEventListener('seeked', onSeeked);
                ctx.drawImage(video, 0, 0);
                resolve(canvas.toDataURL());
            });
        });
    }

    static applyEffect(canvas, effect) {
        const ctx = canvas.getContext('2d');
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        switch (effect) {
            case 'invert':
                for (let i = 0; i < data.length; i += 4) {
                    data[i] = 255 - data[i];     // Red
                    data[i + 1] = 255 - data[i + 1]; // Green
                    data[i + 2] = 255 - data[i + 2]; // Blue
                }
                break;
            case 'sepia':
                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i];
                    const g = data[i + 1];
                    const b = data[i + 2];
                    
                    data[i] = Math.min(255, (r * 0.393) + (g * 0.769) + (b * 0.189));
                    data[i + 1] = Math.min(255, (r * 0.349) + (g * 0.686) + (b * 0.168));
                    data[i + 2] = Math.min(255, (r * 0.272) + (g * 0.534) + (b * 0.131));
                }
                break;
        }

        ctx.putImageData(imageData, 0, 0);
        return canvas;
    }
}

// Utility functions
const Utils = {
    formatFileSize(bytes) {
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        if (bytes === 0) return '0 Byte';
        const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    },

    formatDuration(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        
        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    },

    generateUniqueId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
};

// Initialize the application
const videoCloner = new VideoCloner();

// Additional features that could be added:
// - Video trimming functionality
// - Multiple format export
// - Batch processing
// - Video concatenation
// - Real-time preview of effects
// - Advanced filters and effects
// - Video compression options
// - Watermark addition

console.log('Video Cloner initialized successfully!');
