import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Stack,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
} from '@mui/material';
import { useState } from 'react';

const AddAPIDialog = ({ open, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    url: '',
    method: 'REST',
    category: '',
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = () => {
    onSave(formData);
    setFormData({
      name: '',
      description: '',
      url: '',
      method: 'REST',
      category: '',
    });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>Add New API</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 1 }}>
          <TextField
            fullWidth
            label="API Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
          <TextField
            fullWidth
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            multiline
            rows={3}
          />
          <TextField
            fullWidth
            label="Endpoint URL"
            name="url"
            value={formData.url}
            onChange={handleChange}
            required
            placeholder="/api/v1/..."
          />
          <FormControl fullWidth>
            <InputLabel>Method</InputLabel>
            <Select
              name="method"
              value={formData.method}
              onChange={handleChange}
              label="Method"
            >
              <MenuItem value="REST">REST</MenuItem>
              <MenuItem value="GraphQL">GraphQL</MenuItem>
              <MenuItem value="WebSocket">WebSocket</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            label="Category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            placeholder="e.g., Authentication, Payment, etc."
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!formData.name || !formData.url}
        >
          Add API
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddAPIDialog;