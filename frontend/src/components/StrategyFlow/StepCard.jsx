import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver';
import styles from './StepCard.module.css';

// Variant maps per animationType
const variantMap = {
  slideLeft: {
    hidden: { opacity: 0, x: -80, scale: 0.95 },
    visible: { opacity: 1, x: 0, scale: 1 },
  },
  slideRight: {
    hidden: { opacity: 0, x: 80, scale: 0.95 },
    visible: { opacity: 1, x: 0, scale: 1 },
  },
  scaleUp: {
    hidden: { opacity: 0, scale: 0.7, y: 40 },
    visible: { opacity: 1, scale: 1, y: 0 },
  },
  rotateIn: {
    hidden: { opacity: 0, rotate: -8, scale: 0.9 },
    visible: { opacity: 1, rotate: 0, scale: 1 },
  },
  slideUp: {
    hidden: { opacity: 0, y: 100, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1 },
  },
};

export default function StepCard({ step, index, isActive, onVisible, onInterestClick }) {
  const { ref, isVisible } = useIntersectionObserver({ threshold: 0.35 }, false);
  const [hovered, setHovered] = useState(false);

  const variants = variantMap[step.animationType] || variantMap.slideUp;

  // Notify parent when this card enters view (for progress indicator sync)
  useEffect(() => {
    if (isVisible) onVisible?.();
  }, [isVisible]);

  return (
    <motion.article
      ref={ref}
      className={`${styles.card} ${isActive ? styles.cardActive : ''}`}
      variants={variants}
      initial="hidden"
      animate={isVisible ? 'visible' : 'hidden'}
      transition={{
        duration: 0.75,
        delay: index * 0.05,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      style={{ '--step-color': step.color, '--step-gradient': step.gradient }}
    >
      {/* Glowing border on hover */}
      <motion.div
        className={styles.glowBorder}
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        style={{ '--glow-color': step.color }}
      />

      {/* Step number badge */}
      <div className={styles.stepBadge}>
        <span className={styles.stepNumber}>{step.number}</span>
      </div>

      {/* Card body */}
      <div className={styles.body}>
        <div className={styles.iconWrap}>
          <motion.span
            className={styles.icon}
            animate={hovered ? { scale: 1.2, rotate: [0, -10, 10, 0] } : { scale: 1, rotate: 0 }}
            transition={{ duration: 0.4 }}
          >
            {step.icon}
          </motion.span>
        </div>

        <div className={styles.textContent}>
          <span className={styles.subtitle}>{step.subtitle}</span>
          <h3 className={styles.title}>{step.title}</h3>
          <p className={styles.description}>{step.description}</p>

          {/* Highlights */}
          <div className={styles.highlights}>
            {step.highlights.map((tag) => (
              <motion.span
                key={tag}
                className={styles.tag}
                whileHover={{ scale: 1.05, y: -2 }}
                transition={{ duration: 0.2 }}
              >
                {tag}
              </motion.span>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className={styles.footer}>
        <motion.button
          className={styles.interestedBtn}
          onClick={onInterestClick}
          whileHover={{ scale: 1.04, boxShadow: `0 0 30px ${step.color}55` }}
          whileTap={{ scale: 0.97 }}
          style={{ '--btn-color': step.color }}
        >
          I'm Interested
          <motion.span
            className={styles.btnArrow}
            animate={hovered ? { x: 4 } : { x: 0 }}
            transition={{ duration: 0.25 }}
          >
            →
          </motion.span>
        </motion.button>
      </div>
    </motion.article>
  );
}
