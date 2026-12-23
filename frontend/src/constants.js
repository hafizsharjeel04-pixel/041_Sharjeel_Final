export const GENRES = ['Fiction', 'Science', 'History', 'Technology', 'Other'];
export const LIBRARY_NAME = 'Library Book Manager';

export const NAME_RE = /^[A-Za-z ]{2,50}$/;
export const PHONE_RE = /^03\d{9}$/;

// Dates are shown in Pakistan time.
export const formatDate = (d) =>
  d
    ? new Date(d).toLocaleDateString('en-GB', {
        timeZone: 'Asia/Karachi',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';
