import { StyleSheet } from 'react-native';
import { typography } from '@shared/typography/typography';

// Matches the Terms of Service screen (RSVPModal/rsvp-terms-placeholder).
export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F7F6F2',
  },
  sheet: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 18,
  },
  scrollContent: {
    paddingBottom: 60,
  },
  backButton: {
    paddingVertical: 16,
    paddingHorizontal: 4,
    marginBottom: 8,
  },
  backText: {
    ...typography.body,
    color: '#285F00',
  },
  title: {
    ...typography.h1,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.8,
    color: '#1D1D1B',
    marginBottom: 24,
  },
  meta: {
    ...typography.body,
    color: '#262622',
    marginBottom: 4,
  },
  heading: {
    ...typography.h2,
    color: '#1D1D1B',
    marginTop: 18,
    marginBottom: 12,
  },
  body: {
    ...typography.body,
    fontSize: 17,
    lineHeight: 29,
    color: '#262622',
    marginBottom: 14,
  },
  bold: {
    fontWeight: 700,
  },
  bulletRow: {
    flexDirection: 'row',
    paddingLeft: 4,
    marginBottom: 10,
  },
  bulletDot: {
    ...typography.body,
    fontSize: 17,
    lineHeight: 29,
    color: '#262622',
    width: 18,
  },
  bulletText: {
    ...typography.body,
    flex: 1,
    fontSize: 17,
    lineHeight: 29,
    color: '#262622',
  },
  link: {
    color: '#285F00',
    textDecorationLine: 'underline',
  },
});
