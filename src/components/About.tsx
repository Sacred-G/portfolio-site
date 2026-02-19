import "./styles/About.css";

const About = () => {
  return (
    <div className="about-section" id="about">
      <div className="about-me">
        <h3 className="title">About Me</h3>
        <p className="para">
          Former Auburn football player turned HR and compliance consultant with nearly two decades in software engineering and machine learning, including time at Apple Inc. I help California Title 17 supported living agencies navigate regulatory compliance, Regional Center requirements, and California labor law.
        </p>
        <p className="para">
          Through JFC Technologies, I serve as HRIS Implementation Engineer and IT Director, designing and deploying HR systems while managing technical infrastructure. I co-founded JFSB Consulting Group and launched PDRAgent, an AI platform for workers' compensation document analysis.
        </p>
        <p className="para">
          What I bring to the table:
        </p>
        <ul className="about-list">
          <li>SHRM-SCP certification and 18+ years of technical experience</li>
          <li>Deep expertise in California Title 17 regulations and supported living operations</li>
          <li>Microsoft Certified AI Professional with hands-on ML/AI development skills</li>
          <li>Highly knowledgeable in LLMs like ChatGPT—was using GPT-3 before the world knew ChatGPT existed</li>
          <li>Experience training and developing LLMs that can run completely offline</li>
          <li>Full Stack Developer with expertise in RESTful APIs, JavaScript, TypeScript, Angular, and Svelte</li>
          <li>Real-world experience managing both people and systems in highly regulated environments</li>
        </ul>
        <p className="para">
          I'm passionate about helping supported living agencies build compliant, efficient operations so they can focus on their mission: supporting individuals with developmental disabilities in living their best lives.
        </p>
      </div>
    </div>
  );
};

export default About;
