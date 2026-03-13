import { motion } from 'framer-motion';
import styles from './FileUpload.module.css';

const STATUS_CONFIG = {
  pending:    { color: '#f59e0b', label: 'Queued',     icon: '⏳' },
  processing: { color: '#00d4ff', label: 'Processing', icon: '⚙️' },
  completed:  { color: '#10b981', label: 'Completed',  icon: '✅' },
  failed:     { color: '#ef4444', label: 'Failed',     icon: '❌' },
};

export default function JobStatus({ jobId, status }) {
  if (!status) return (
    <div className={styles.jobCard}>
      <p className={styles.jobLabel}>Job ID: <code>{jobId}</code></p>
      <div className={styles.skeleton} />
    </div>
  );

  const cfg = STATUS_CONFIG[status.status] || STATUS_CONFIG.pending;

  return (
    <div className={styles.jobCard} style={{ '--status-color': cfg.color }}>
      <div className={styles.jobHeader}>
        <span className={styles.jobIcon}>{cfg.icon}</span>
        <div>
          <p className={styles.jobLabel}>Job Status</p>
          <p className={styles.jobStatus} style={{ color: cfg.color }}>{cfg.label}</p>
        </div>
        <code className={styles.jobId}>{jobId.slice(0, 8)}…</code>
      </div>

      {/* Progress bar */}
      <div className={styles.progressBar}>
        <motion.div
          className={styles.progressFill}
          style={{ background: cfg.color }}
          animate={{ width: `${status.progress || 0}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
      <p className={styles.progressLabel}>{status.progress || 0}% complete</p>

      {status.file && (
        <p className={styles.fileDetail}>
          📎 {status.file.original_name} ({(status.file.file_size / 1024).toFixed(1)} KB)
        </p>
      )}

      {status.status === 'failed' && status.errorMessage && (
        <p className={styles.errorDetail}>Error: {status.errorMessage}</p>
      )}

      {status.status === 'processing' && (
        <p className={styles.processingNote}>
          <span className={styles.pulse}>●</span> Workers are processing your file…
        </p>
      )}
    </div>
  );
}
