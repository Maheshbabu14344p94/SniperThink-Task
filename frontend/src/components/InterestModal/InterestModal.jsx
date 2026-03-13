import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { submitInterest } from '../../services/api';
import styles from './InterestModal.module.css';

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.88, y: 40 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', damping: 28, stiffness: 280 } },
  exit:    { opacity: 0, scale: 0.88, y: 40, transition: { duration: 0.2 } },
};

export default function InterestModal({ step, onClose }) {
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setStatus('loading');
    setErrorMsg('');
    try {
      await submitInterest({
        name: data.name,
        email: data.email,
        selectedStep: step.title,
      });
      setStatus('success');
    } catch (err) {
      setErrorMsg(err.message);
      setStatus('error');
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className={styles.backdrop}
        variants={backdropVariants}
        initial="hidden"
        animate="visible"
        exit="hidden"
        onClick={(e) => e.target === e.currentTarget && onClose()}
        role="dialog"
        aria-modal="true"
        aria-label={`Express interest in ${step.title}`}
      >
        <motion.div
          className={styles.modal}
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          style={{ '--modal-color': step.color }}
        >
          {/* Close button */}
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close modal">
            ✕
          </button>

          {/* Header */}
          <div className={styles.header}>
            <span className={styles.icon}>{step.icon}</span>
            <div>
              <p className={styles.eyebrow} style={{ color: step.color }}>
                Step {step.number}
              </p>
              <h2 className={styles.title}>{step.title}</h2>
              <p className={styles.subtitle}>Tell us a bit about yourself and we'll be in touch.</p>
            </div>
          </div>

          {/* Form or success state */}
          <AnimatePresence mode="wait">
            {status === 'success' ? (
              <motion.div
                key="success"
                className={styles.successState}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                <div className={styles.successIcon}>🎉</div>
                <h3>You're on the list!</h3>
                <p>Our team will reach out about <strong>{step.title}</strong> soon.</p>
                <motion.button
                  className={styles.closeModalBtn}
                  onClick={onClose}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                >
                  Close
                </motion.button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                className={styles.form}
                onSubmit={handleSubmit(onSubmit)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                noValidate
              >
                <div className={styles.fieldGroup}>
                  <label className={styles.label} htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    className={`${styles.input} ${errors.name ? styles.inputError : ''}`}
                    placeholder="Jane Doe"
                    {...register('name', {
                      required: 'Name is required.',
                      minLength: { value: 2, message: 'Name must be at least 2 characters.' },
                    })}
                  />
                  {errors.name && <span className={styles.error}>{errors.name.message}</span>}
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.label} htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    type="email"
                    className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                    placeholder="jane@example.com"
                    {...register('email', {
                      required: 'Email is required.',
                      pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email.' },
                    })}
                  />
                  {errors.email && <span className={styles.error}>{errors.email.message}</span>}
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.label}>Selected Step</label>
                  <div className={styles.selectedStep} style={{ borderColor: step.color }}>
                    <span>{step.icon}</span>
                    <span>{step.title}</span>
                  </div>
                </div>

                {status === 'error' && (
                  <motion.p
                    className={styles.serverError}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {errorMsg}
                  </motion.p>
                )}

                <motion.button
                  type="submit"
                  className={styles.submitBtn}
                  disabled={status === 'loading'}
                  whileHover={{ scale: status !== 'loading' ? 1.03 : 1 }}
                  whileTap={{ scale: 0.97 }}
                  style={{ '--btn-color': step.color }}
                >
                  {status === 'loading' ? (
                    <span className={styles.spinner} />
                  ) : (
                    "Submit Interest"
                  )}
                </motion.button>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
