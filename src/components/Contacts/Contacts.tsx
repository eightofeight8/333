import React, { useState } from 'react';
import { Mail, Send, Phone, Copy, Check, ExternalLink } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../Icons/BrandIcons';
import { ContactItem, ContactType } from '../../types/portfolio';
import { useLanguage } from '../../context/LanguageContext';
import { contactItems } from '../../data/portfolioData';
import styles from './Contacts.module.css';

export const Contacts: React.FC = () => {
  const { locale, t } = useLanguage();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const getContactIcon = (type: ContactType) => {
    switch (type) {
      case 'email':
        return <Mail size={20} className={styles.contactIcon} aria-hidden="true" />;
      case 'telegram':
        return <Send size={20} className={styles.contactIcon} aria-hidden="true" />;
      case 'github':
        return <GithubIcon size={20} className={styles.contactIcon} aria-hidden="true" />;
      case 'linkedin':
        return <LinkedinIcon size={20} className={styles.contactIcon} aria-hidden="true" />;
      case 'phone':
        return <Phone size={20} className={styles.contactIcon} aria-hidden="true" />;
      default:
        return <Mail size={20} className={styles.contactIcon} aria-hidden="true" />;
    }
  };

  const handleCopy = async (item: ContactItem) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(item.displayValue);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = item.displayValue;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopiedId(item.id);
      setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch {
      // Fallback ignore
    }
  };

  return (
    <section className={styles.contactsSection} id="contacts" aria-labelledby="contacts-heading">
      <div className="container">
        <div className={styles.header}>
          <h2 id="contacts-heading" className={styles.heading}>
            {t.contacts.heading}
          </h2>
          <div className={styles.divider} aria-hidden="true">
            <span className={styles.dividerDiamond}>◆</span>
          </div>
          <p className={styles.subtitle}>{t.contacts.subtitle}</p>
        </div>

        <div className={styles.grid}>
          {contactItems.map((item) => {
            const isCopied = copiedId === item.id;

            return (
              <div key={item.id} className={styles.card}>
                <div className={styles.iconWrapper}>{getContactIcon(item.type)}</div>

                <div className={styles.infoWrapper}>
                  <span className={styles.contactLabel}>{item.label[locale]}</span>
                  <a
                    href={item.href}
                    target={item.type === 'email' || item.type === 'phone' ? undefined : '_blank'}
                    rel={item.type === 'email' || item.type === 'phone' ? undefined : 'noopener noreferrer'}
                    className={styles.contactValue}
                  >
                    <span>{item.displayValue}</span>
                    {item.type !== 'email' && item.type !== 'phone' && (
                      <ExternalLink size={14} className={styles.extIcon} aria-hidden="true" />
                    )}
                  </a>
                </div>

                {item.copyable && (
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className={`${styles.copyBtn} ${isCopied ? styles.copySuccess : ''}`}
                    aria-label={isCopied ? t.contacts.copied : `${t.contacts.copy} ${item.displayValue}`}
                    title={isCopied ? t.contacts.copied : t.contacts.copy}
                  >
                    {isCopied ? (
                      <>
                        <Check size={15} aria-hidden="true" />
                        <span className={styles.copyText}>{t.contacts.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy size={15} aria-hidden="true" />
                        <span className={styles.copyText}>{t.contacts.copy}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
