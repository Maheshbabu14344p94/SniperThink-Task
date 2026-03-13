import { motion } from 'framer-motion';
import styles from './FileUpload.module.css';

export default function JobResult({ result }) {
  const stats = [
    { label: 'Words',      value: result.wordCount?.toLocaleString(),      icon: '📝' },
    { label: 'Paragraphs', value: result.paragraphCount?.toLocaleString(), icon: '¶'  },
    { label: 'Sentences',  value: result.sentenceCount?.toLocaleString(),  icon: '💬' },
    { label: 'Characters', value: result.characterCount?.toLocaleString(), icon: '🔤' },
  ];

  return (
    <motion.div
      className={styles.resultCard}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h3 className={styles.resultTitle}>📊 Analysis Results</h3>

      <div className={styles.statsGrid}>
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            className={styles.statItem}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <span className={styles.statIcon}>{s.icon}</span>
            <span className={styles.statValue}>{s.value}</span>
            <span className={styles.statLabel}>{s.label}</span>
          </motion.div>
        ))}
      </div>

      {result.topKeywords?.length > 0 && (
        <div className={styles.keywords}>
          <p className={styles.keywordsLabel}>Top Keywords</p>
          <div className={styles.keywordTags}>
            {result.topKeywords.map((kw, i) => (
              <motion.span
                key={kw}
                className={styles.keyword}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + i * 0.05 }}
              >
                {kw}
              </motion.span>
            ))}
          </div>
        </div>
      )}

      {result.processingTimeMs && (
        <p className={styles.processingTime}>
          ⚡ Processed in {result.processingTimeMs}ms
        </p>
      )}
    </motion.div>
  );
}
