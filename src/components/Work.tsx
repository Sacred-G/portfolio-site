import "./styles/Work.css";
import WorkImage from "./WorkImage";
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const Work = () => {
  const sectionRef = useRef<HTMLDivElement | null>(null);

  const projects = [
    {
      title: "Supported Living Agency Website",
      category: "rflovinghands",
      tools: "TypeScript, React, Node.js, Responsive design",
      image: "/images/rflovinghands.png",
    },
    {
      title: "AI Automation Platform",
      category: "axxionai",
      tools: "AI automation, Workflow integration, Modern web stack",
      image: "/images/axxionai.png",
    },
    {
      title: "Centered Support Services",
      category: "centeredsupportservice",
      tools: "Service management, Client portal, Scheduling system",
      image: "/images/centeredsupportservice.png",
    },
    {
      title: "Includemetooplease Platform",
      category: "Includemetooplease",
      tools: "Supported living, Care management, User accessibility",
      image: "/images/Includemetooplease.png",
    },
    {
      title: "Workers Comp Rating Application",
      category: "complegal",
      tools: "Insurance calculations, Data processing, Compliance tracking",
      image: "/images/complegal.png",
    },
    null, // Empty space to maintain layout
  ];

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      let translateX = 0;
      let timeline: gsap.core.Timeline | null = null;

      const build = () => {
        const boxes = Array.from(document.getElementsByClassName("work-box"));
        const container = document.querySelector(".work-container");
        const flex = document.querySelector(".work-flex");
        if (!boxes.length || !container || !flex) {
          console.log("Work section elements not found");
          return;
        }

        const rectLeft = container.getBoundingClientRect().left;
        const rect = (boxes[0] as HTMLElement).getBoundingClientRect();
        const parentWidth = (boxes[0] as HTMLElement).parentElement?.getBoundingClientRect().width;
        if (!parentWidth) return;

        const padding =
          parseInt(window.getComputedStyle(boxes[0] as Element).padding) / 2;
        translateX = rect.width * boxes.length - (rectLeft + parentWidth) + padding;

        console.log("Work scroll setup:", {
          boxesCount: boxes.length,
          rectWidth: rect.width,
          translateX,
          rectLeft,
          parentWidth,
          padding
        });

        timeline?.kill();
        ScrollTrigger.getById("work")?.kill();

        // Ensure minimum scroll distance
        const finalTranslateX = Math.max(translateX, 1000);

        timeline = gsap.timeline({
          scrollTrigger: {
            trigger: ".work-section",
            start: "top top",
            end: `+=${finalTranslateX}`,
            scrub: true,
            pin: true,
            id: "work",
            invalidateOnRefresh: true,
          },
        });

        timeline.to(".work-flex", {
          x: -finalTranslateX,
          ease: "none",
        });

        console.log("ScrollTrigger created with end:", `+=${finalTranslateX}`);
      };

      // Delay to ensure DOM is ready
      setTimeout(() => {
        build();
        ScrollTrigger.refresh();
      }, 200);

      const onResize = () => {
        setTimeout(() => {
          build();
          ScrollTrigger.refresh();
        }, 100);
      };
      window.addEventListener("resize", onResize);

      return () => {
        window.removeEventListener("resize", onResize);
        timeline?.kill();
        ScrollTrigger.getById("work")?.kill();
      };
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="work-section" id="work" ref={sectionRef}>
      <div className="work-container section-container">
        <h2>
          My <span>Work</span>
        </h2>
        <div className="work-flex">
          {projects.map((project, index) => {
            if (!project) {
              // Empty space placeholder
              return (
                <div className="work-box" key={`empty-${index}`}>
                  <div className="work-info">
                    <div className="work-title">
                      <h3>0{index + 1}</h3>
                      <div>
                        <h4>Coming Soon</h4>
                        <p>Future Project</p>
                      </div>
                    </div>
                    <h4>Tools and features</h4>
                    <p>More exciting projects in development</p>
                  </div>
                  <WorkImage image="/images/placeholder.webp" alt="Coming Soon" />
                </div>
              );
            }
            
            return (
              <div className="work-box" key={project.title}>
                <div className="work-info">
                  <div className="work-title">
                    <h3>0{index + 1}</h3>

                    <div>
                      <h4>{project.title}</h4>
                      <p>{project.category}</p>
                    </div>
                  </div>
                  <h4>Tools and features</h4>
                  <p>{project.tools}</p>
                </div>
                <WorkImage image={project.image} alt={project.title} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Work;
