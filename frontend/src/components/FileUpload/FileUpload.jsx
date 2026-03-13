import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { uploadFile, getJobStatus, getJobResult } from '../../services/api';
import JobStatus from './JobStatus';
import JobResult from './JobResult';
import styles from './FileUpload.module.css';

const ACCEPTED = ['application/pdf', 'text/plain'];
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

export default function FileUpload() {
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadState, setUploadState] = useState('idle'); // idle | uploading | done | error
  const [jobId, setJobId] = useState(null);
  const [jobStatus, setJobStatus] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const pollingRef = useRef(null);

  const reset = () => {
    setFile(null);
    setUploadProgress(0);
    setUploadState('idle');
    setJobId(null);
    setJobStatus(null);
    setResult(null);
    setError('');
    clearInterval(pollingRef.current);
  };

  const validateFile = (f) => {
    if (!f) return 'No file selected.';
    const ext = f.name.split('.').pop().toLowerCase();
    if (!['pdf', 'txt'].includes(ext)) return 'Only PDF and TXT files are allowed.';
    if (f.size > MAX_SIZE) return 'File must not exceed 10MB.';
    return null;
  };

  const startPolling = (id) => {
    pollingRef.current = setInterval(async () => {
      try {
        const status = await getJobStatus(id);
        setJobStatus(status);

        if (status.status === 'completed') {
          clearInterval(pollingRef.current);
          const res = await getJobResult(id);
          setResult(res);
        } else if (status.status === 'failed') {
          clearInterval(pollingRef.current);
        }
      } catch {
        clearInterval(pollingRef.current);
      }
    }, 2000);
  };

  const handleUpload = async (f) => {
    const err = validateFile(f);
    if (err) { setError(err); return; }

    setFile(f);
    setError('');
    setUploadState('uploading');
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', f);

    try {
      const res = await uploadFile(formData, (evt) => {
        if (evt.total) {
          setUploadProgress(Math.round((evt.loaded / evt.total) * 100));
        }
      });

      setJobId(res.jobId);
      setUploadState('done');
      startPolling(res.jobId);
    } catch (err) {
      setError(err.message);
      setUploadState('error');
    }
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleUpload(dropped);
  }, []);

  const onDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const onDragLeave = () => setDragging(false);

  return (
    <section className={styles.section} id="file-processor">
      <motion.div
        className={styles.header}
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
      >
        <span className={styles.eyebrow}>Part 2 Demo</span>
        <h2 className={styles.title}>
          Distributed File <span className={styles.accent}>Processor</span>
        </h2>
        <p className={styles.subtitle}>
          Upload a PDF or TXT file. Our distributed workers will extract insights asynchronously.
        </p>
      </motion.div>

      <div className={styles.workspace}>
        {/* Upload Zone */}
        <AnimatePresence mode="wait">
          {uploadState === 'idle' && (
            <motion.div
              key="dropzone"
              className={`${styles.dropzone} ${dragging ? styles.dragging : ''}`}
              onDrop={onDrop}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.3 }}
            >
              <div className={styles.dropContent}>
                <motion.div
                  className={styles.uploadIcon}
                  animate={dragging ? { scale: 1.2, rotate: 10 } : { scale: 1, rotate: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  📄
                </motion.div>
                <p className={styles.dropText}>
                  {dragging ? 'Drop it!' : 'Drag & drop your file here'}
                </p>
                <p className={styles.dropSubtext}>PDF or TXT, max 10MB</p>
                <div className={styles.divider}><span>or</span></div>
                <motion.button
                  className={styles.browseBtn}
                  onClick={() => inputRef.current?.click()}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                >
                  Browse Files
                </motion.button>
                <input
                  ref={inputRef}
                  type="file"
                  accept=".pdf,.txt"
                  style={{ display: 'none' }}
                  onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
                />
              </div>
            </motion.div>
          )}

          {uploadState === 'uploading' && (
            <motion.div
              key="uploading"
              className={styles.uploadingState}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className={styles.fileInfo}>
                <span className={styles.fileIcon}>📤</span>
                <div>
                  <p className={styles.fileName}>{file?.name}</p>
                  <p className={styles.fileSize}>{(file?.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
              <div className={styles.progressBar}>
                <motion.div
                  className={styles.progressFill}
                  animate={{ width: `${uploadProgress}%` }}
                  transition={{ duration: 0.2 }}
                />
              </div>
              <p className={styles.progressLabel}>Uploading... {uploadProgress}%</p>
            </motion.div>
          )}

          {(uploadState === 'done' || uploadState === 'error') && (
            <motion.div
              key="status"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={styles.statusSection}
            >
              {jobId && <JobStatus jobId={jobId} status={jobStatus} />}
              {result && <JobResult result={result} />}
              <motion.button
                className={styles.resetBtn}
                onClick={reset}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
              >
                Upload Another File
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <motion.p
            className={styles.error}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            ⚠ {error}
          </motion.p>
        )}
      </div>
    </section>
  );
}
