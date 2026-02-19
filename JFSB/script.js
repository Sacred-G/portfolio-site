document.addEventListener("DOMContentLoaded", function () {

    Shery.mouseFollower();
    Shery.makeMagnet("#right .magnet");
    Shery.makeMagnet("#left img");

    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from("#page-2 video", {
        y: 200,
        opacity: 0
    })

        .from("#heading h1", {
            y: 30,
            clipPath: "inset(0 0 100% 0)",
            ease: "power2.out",
            duration: 2
        })

        .from("#right a", {
            y: 30,
            opacity: 0,
            duration: 1
        }, "-=1.8");

    Shery.hoverWithMediaCircle(".hvr", { videos: ["./assets/hneg.mp4"] });

    gsap.to(".fleftelem", {
        scrollTrigger: {
            trigger: "#fimages",
            pin: true,
            start: "top top",
            end: "bottom bottom",
            endTrigger: ".last",
            scrub: 1
        },
        y: "-300%",
        ease: Power1
    });

    let sections = document.querySelectorAll(".fleftelem");

    Shery.imageEffect(".images", {
        style: 5,
        config: {
            onMouse: { value: 1 },
            "zindex": { "value": "999999", "range": [-9999999, 9999999] }
        },
        slideStyle: (setScroll) => {
            sections.forEach(function (section, index) {
                section.addEventListener("click", function () {
                    setScroll(index);
                });
                ScrollTrigger.create({
                    trigger: section,
                    start: "top top",
                    scrub: 1,
                    onUpdate: function (prog) {
                        setScroll(prog.progress + index);
                    },
                });
            });
        },
    });

    document.querySelectorAll('.link-row').forEach(linkRow => {
        linkRow.addEventListener('mouseenter', () => {
            linkRow.style.color = '#ccc';
        });
        linkRow.addEventListener('mouseleave', () => {
            linkRow.style.color = '#fff';
        });
    });

    gsap.to(".follow-section", {
        transform: "translateX(-100%)",
        scrollTrigger: {
            trigger: "footer",
            scroller: "body",
            pin: true,
            scrub: 2,
            start: "top 0%",
            end: "top -110%",
        }
    })

    // Floating Tech Balls
    initTechBalls();
});

function initTechBalls() {
    console.log('initTechBalls called');
    const canvas = document.getElementById('tech-canvas');
    console.log('Canvas element:', canvas);
    if (!canvas) {
        console.log('Canvas not found');
        return;
    }
    
    canvas.style.border = 'none';
    canvas.style.backgroundColor = '';
    canvas.style.width = '100%';
    canvas.style.height = '400px';
    canvas.style.display = 'block';
    canvas.style.minHeight = '200px';
    
    const ctx = canvas.getContext('2d');
    console.log('Canvas context:', ctx);
    const balls = [];
    const techImages = [
        './assets/images/react2.webp',
        './assets/images/next2.webp', 
        './assets/images/node2.webp',
        './assets/images/express.webp',
        './assets/images/mongo.webp',
        './assets/images/mysql.webp',
        './assets/images/typescript.webp',
        './assets/images/javascript.webp'
    ];
    
    let mouseX = 0;
    let mouseY = 0;
    let loadedImages = 0;
    let imagesToLoad = techImages.length;
    let animationStarted = false;
    
    function resizeCanvas() {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        console.log('Canvas resized:', canvas.width, 'x', canvas.height);
    }
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    class TechBall {
        constructor(x, y, radius, image, color) {
            this.x = x;
            this.y = y;
            this.radius = radius;
            this.image = image;
            this.color = color;
            this.vx = (Math.random() - 0.5) * 2;
            this.vy = (Math.random() - 0.5) * 2;
            this.mass = radius;
        }
        
        update() {
            // Mouse interaction
            const dx = mouseX - this.x;
            const dy = mouseY - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 100) {
                const force = (100 - distance) / 100;
                const angle = Math.atan2(dy, dx);
                this.vx -= Math.cos(angle) * force * 2;
                this.vy -= Math.sin(angle) * force * 2;
            }
            
            // Apply velocity
            this.x += this.vx;
            this.y += this.vy;
            
            // Friction
            this.vx *= 0.98;
            this.vy *= 0.98;
            
            // Bounce off walls
            if (this.x - this.radius < 0 || this.x + this.radius > canvas.width) {
                this.vx = -this.vx * 0.8;
                this.x = Math.max(this.radius, Math.min(canvas.width - this.radius, this.x));
            }
            if (this.y - this.radius < 0 || this.y + this.radius > canvas.height) {
                this.vy = -this.vy * 0.8;
                this.y = Math.max(this.radius, Math.min(canvas.height - this.radius, this.y));
            }
        }
        
        draw() {
            // Draw white ping pong ball
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            
            // Draw the tech logo - ONE TIME ONLY, centered
            if (this.image && this.image.complete) {
                // Logo should be about 50% of the ball diameter
                const logoSize = this.radius * 1.0;
                const logoX = this.x - logoSize / 2;
                const logoY = this.y - logoSize / 2;
                
                // Save context for clipping
                ctx.save();
                
                // Clip to ball shape so logo doesn't overflow
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.clip();
                
                // Draw logo once, centered
                ctx.drawImage(this.image, logoX, logoY, logoSize, logoSize);
                
                ctx.restore();
            }
            
            // Add 3D sphere effect with gradient overlay
            const gradient = ctx.createRadialGradient(
                this.x - this.radius * 0.4,
                this.y - this.radius * 0.4,
                0,
                this.x,
                this.y,
                this.radius
            );
            gradient.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
            gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.1)');
            gradient.addColorStop(0.8, 'rgba(0, 0, 0, 0)');
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0.2)');
            
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill();
            
            // Subtle border
            ctx.strokeStyle = 'rgba(200, 200, 200, 0.4)';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
        
        checkCollision(other) {
            const dx = other.x - this.x;
            const dy = other.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < this.radius + other.radius) {
                const angle = Math.atan2(dy, dx);
                const sin = Math.sin(angle);
                const cos = Math.cos(angle);
                
                // Rotate velocities
                const vx1 = this.vx * cos + this.vy * sin;
                const vy1 = this.vy * cos - this.vx * sin;
                const vx2 = other.vx * cos + other.vy * sin;
                const vy2 = other.vy * cos - other.vx * sin;
                
                // Collision reaction
                const finalVx1 = ((this.mass - other.mass) * vx1 + 2 * other.mass * vx2) / (this.mass + other.mass);
                const finalVx2 = ((other.mass - this.mass) * vx2 + 2 * this.mass * vx1) / (this.mass + other.mass);
                
                // Rotate back
                this.vx = finalVx1 * cos - vy1 * sin;
                this.vy = vy1 * cos + finalVx1 * sin;
                other.vx = finalVx2 * cos - vy2 * sin;
                other.vy = vy2 * cos + finalVx2 * sin;
                
                // Separate balls
                const overlap = this.radius + other.radius - distance;
                const separationX = overlap * cos / 2;
                const separationY = overlap * sin / 2;
                
                this.x -= separationX;
                this.y -= separationY;
                other.x += separationX;
                other.y += separationY;
            }
        }
    }
    
    const colors = ['#61DAFB', '#000000', '#339933', '#000000', '#47A248', '#4479A1', '#3178C6', '#F7DF1E'];
    
    // Load images and create balls
    techImages.forEach((src, index) => {
        const img = new Image();
        img.onload = () => {
            loadedImages++;
            console.log('Image loaded:', src);
            if (loadedImages === imagesToLoad && !animationStarted) {
                animationStarted = true;
                createBalls();
                animate();
            }
        };
        img.onerror = () => {
            loadedImages++;
            console.log('Image failed to load:', src);
            if (loadedImages === imagesToLoad && !animationStarted) {
                animationStarted = true;
                createBalls();
                animate();
            }
        };
        img.src = src;
        techImages[index] = img;
    });
    
    function createBalls() {
        console.log('Creating balls...');
        for (let i = 0; i < 25; i++) {
            const radius = 25 + Math.random() * 30;
            const x = radius + Math.random() * (canvas.width - radius * 2);
            const y = radius + Math.random() * (canvas.height - radius * 2);
            const imageIndex = Math.floor(Math.random() * techImages.length);
            const image = techImages[imageIndex];
            const color = colors[imageIndex];
            balls.push(new TechBall(x, y, radius, image, color));
        }
        console.log('Created', balls.length, 'balls');
    }
    
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
        mouseY = e.clientY - rect.top;
    });
    
    canvas.addEventListener('mouseleave', () => {
        mouseX = canvas.width / 2;
        mouseY = canvas.height / 2;
    });
    
    function animate() {
        // Clear canvas completely each frame
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Update and draw balls
        for (let i = 0; i < balls.length; i++) {
            balls[i].update();
            
            // Check collisions
            for (let j = i + 1; j < balls.length; j++) {
                balls[i].checkCollision(balls[j]);
            }
            
            balls[i].draw();
        }
        
        requestAnimationFrame(animate);
    }
    
    // Initialize with mouse in center
    mouseX = canvas.width / 2;
    mouseY = canvas.height / 2;
    
    // Start animation immediately even if images don't load
    setTimeout(() => {
        if (!animationStarted) {
            animationStarted = true;
            console.log('Starting with colored balls...');
            createBalls();
            animate();
        }
    }, 1000);
}