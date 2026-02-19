import "./styles/Career.css";

const Career = () => {
  return (
    <div className="career-section section-container">
      <div className="career-container">
        <h2>
          My career <span>&</span>
          <br /> experience
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot"></div>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Software Engineer</h4>
                <h5>Automation & internal tools</h5>
              </div>
              <h3>Previously</h3>
            </div>
            <p>
              Build pragmatic web apps and automations that eliminate repetitive
              work—turning business requirements into maintainable software and
              clear documentation.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>HR Process Engineer</h4>
                <h5>Workflow design & compliance</h5>
              </div>
              <h3>Previously</h3>
            </div>
            <p>
              Design end-to-end onboarding/offboarding workflows, HRIS process
              mapping, and compliance-first documentation—then automate the work
              teams get stuck doing repeatedly.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>IT Director</h4>
                <h5>Operations & Microsoft 365</h5>
              </div>
              <h3>Current</h3>
            </div>
            <p>
              Lead high-accountability IT operations with a focus on Microsoft
              365 tenant administration, Teams-based collaboration workflows,
              and process standardization that scales.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Career;
