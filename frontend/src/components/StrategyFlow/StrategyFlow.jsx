import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { useRef, useState } from 'react';
import { strategySteps } from '../../data/strategySteps';
import StepCard from './StepCard';
import ProgressIndicator from './ProgressIndicator';
import InterestModal from '../InterestModal/InterestModal';
import styles from './StrategyFlow.module.css';

export default function StrategyFlow() {
  const sectionRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStep, setSelectedStep] = useState(null);

  // Scroll-driven progress for the whole section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 25,
    restDelta: 0.001,
  });

  // Animated gradient shift on scroll
  const hue = useTransform(smoothProgress, [0, 1], [200, 280]);

  const handleInterestClick = (step) => {
    setSelectedStep(step);
    setModalOpen(true);
  };

  return (
    <section ref={sectionRef} className={styles.section} id="how-it-works">
      {/* Section Header */}
      <motion.div
        className={styles.header}
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <motion.span className={styles.eyebrow}>
          Our Process
        </motion.span>
        <h2 className={styles.title}>
          How <span className={styles.titleAccent}>SniperThink</span> Works
        </h2>
        <p className={styles.subtitle}>
          A battle-tested methodology that transforms ambition into measurable,
          compounding growth.
        </p>

        {/* Scroll-driven progress bar */}
        <div className={styles.scrollBarTrack}>
          <motion.div
            className={styles.scrollBarFill}
            style={{ scaleX: smoothProgress, transformOrigin: 'left' }}
          />
        </div>
      </motion.div>

      {/* Main content: progress indicator + steps */}
      <div className={styles.content}>
        <ProgressIndicator
          steps={strategySteps}
          activeStep={activeStep}
          scrollProgress={smoothProgress}
        />

        <div className={styles.stepsContainer}>
          {strategySteps.map((step, index) => (
            <StepCard
              key={step.id}
              step={step}
              index={index}
              isActive={activeStep === index}
              onVisible={() => setActiveStep(index)}
              onInterestClick={() => handleInterestClick(step)}
            />
          ))}
        </div>
      </div>

      {/* Interest Modal */}
      {modalOpen && (
        <InterestModal
          step={selectedStep}
          onClose={() => setModalOpen(false)}
        />
      )}
    </section>
  );
}
