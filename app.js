
const vid = document.querySelector('.vid');
const prog = document.querySelector('.progress');
const captions = document.querySelectorAll('.caption');

// 1. Wait for video metadata
function ready() {

    return new Promise((resolve, reject) => {

        const checkDuration = () => {

            if (
                vid.readyState >= 1 &&
                Number.isFinite(vid.duration) &&
                vid.duration > 0
            ) {
                cleanup();
                resolve(vid.duration);
            }

        };

        const onError = () => {
            cleanup();
            reject(new Error('Video failed to load'));
        };

        const cleanup = () => {
            vid.removeEventListener('loadedmetadata', checkDuration);
            vid.removeEventListener('durationchange', checkDuration);
            vid.removeEventListener('error', onError);
        };

        vid.addEventListener('loadedmetadata', checkDuration);
        vid.addEventListener('durationchange', checkDuration);
        vid.addEventListener('error', onError);

        checkDuration();

    });

}


// 2. Initialize GSAP
ready().then((duration) => {

    console.log('Video duration:', duration);

    gsap.registerPlugin(ScrollTrigger);

    vid.pause();

    const proxy = {
        time: 0
    };

    let desiredTime = 0;
    let seekPending = false;
    let frameRequested = false;


    // 3. Update video frame
    function updateVideo() {

        if (seekPending) return;

        const target = Math.max(
            0,
            Math.min(desiredTime, duration)
        );

        if (Math.abs(vid.currentTime - target) < 0.02) {
            return;
        }

        seekPending = true;

        vid.currentTime = target;

    }


    // 4. Request latest frame
    function setFrame() {

        desiredTime = proxy.time;

        if (!frameRequested) {

            frameRequested = true;

            requestAnimationFrame(() => {

                frameRequested = false;

                updateVideo();

            });

        }

    }


    // 5. Handle completed video seeks
    vid.addEventListener('seeked', () => {

        seekPending = false;

        if (Math.abs(vid.currentTime - desiredTime) > 0.02) {
            updateVideo();
        }

    });


    // 6. Create GSAP timeline
    const tl = gsap.timeline({

        defaults: {
            ease: "none"
        },

        scrollTrigger: {

            trigger: ".scroll-track",

            start: "top top",

            end: "bottom bottom",

            scrub: 1,

            onUpdate: (self) => {

                prog.style.width =
                    (self.progress * 100) + "%";

            }

        }

    });


    // 7. Animate video according to scroll
    tl.to(proxy, {

        time: duration,

        duration: duration,

        ease: "none",

        onUpdate: setFrame

    });


    // 8. Set initial video frame
    setFrame();


}).catch((error) => {

    console.error('Video initialization error:', error);

});
