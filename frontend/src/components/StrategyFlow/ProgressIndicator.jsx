import { motion, useTransform } from 'framer-motion';
import styles from './ProgressIndicator.module.css';

export default function ProgressIndicator({ steps, activeStep, scrollProgress }) {
  // Map scroll progress to active dot indicator width
  const lineHeight = useTransform(scrollProgress, [0, 1], ['0%', '100%']);

  return (
    <aside className={styles.container}>
      {/* Vertical track */}
      <div className={styles.track}>
        <motion.div
          className={styles.trackFill}
          style={{ height: lineHeight }}
        />
      </div>

      {/* Step dots */}
      <div className={styles.dots}>
        {steps.map((step, index) => {
          const isActive = activeStep === index;
          const isPassed = activeStep > index;

          return (
            <motion.div
              key={step.id}
              className={styles.dot}
              animate={{
                scale: isActive ? 1.35 : 1,
                backgroundColor: isActive || isPassed ? step.color : 'transparent',
                borderColor: isActive || isPassed ? step.color : 'rgba(255,255,255,0.2)',
              }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              title={step.title}
            >
              {isPassed && (
                <motion.span
                  className={styles.checkmark}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  ✓
                </motion.span>
              )}

              {/* Tooltip */}
              <div className={styles.tooltip}>
                <span className={styles.tooltipNumber}>{step.number}</span>
                <span className={styles.tooltipTitle}>{step.title}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </aside>
  );
}
