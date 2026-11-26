import { Box, Tooltip, Typography } from '@mui/material';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { GLOSSARY } from '../lib/glossary';

function TipContent({ k, title, body }) {
  const entry = k ? GLOSSARY[k] : { title, body };
  if (!entry) return null;
  return (
    <Box>
      {entry.title && <Typography sx={{ fontWeight: 600, fontSize: '0.8125rem', mb: 0.25 }}>{entry.title}</Typography>}
      <Typography sx={{ fontSize: '0.8125rem', lineHeight: 1.45 }}>{entry.body}</Typography>
    </Box>
  );
}

/** Inline technical word with a dotted underline that explains itself on hover or focus. */
export function Term({ k, children }) {
  return (
    <Tooltip title={<TipContent k={k} />}>
      <Box
        component="span"
        tabIndex={0}
        sx={{ borderBottom: '1px dotted', borderColor: 'text.secondary', cursor: 'help', outline: 'none', '&:focus-visible': { bgcolor: 'action.hover' } }}
      >
        {children ?? GLOSSARY[k]?.title}
      </Box>
    </Tooltip>
  );
}

/** Small "?" icon with an explanation. */
export function HelpTip({ k, title, body, size = 15 }) {
  return (
    <Tooltip title={<TipContent k={k} title={title} body={body} />}>
      <Box
        component="span"
        tabIndex={0}
        aria-label={k ? GLOSSARY[k]?.title : title}
        sx={{ display: 'inline-flex', verticalAlign: 'middle', color: 'text.disabled', cursor: 'help', ml: 0.5, '&:hover, &:focus-visible': { color: 'text.secondary' }, outline: 'none' }}
      >
        <HelpOutlineIcon sx={{ fontSize: size }} />
      </Box>
    </Tooltip>
  );
}
