import React, { useState } from 'react';
import { ThemeProvider } from 'styled-components';
import { theme } from './styles/theme';
import { GlobalStyles } from './styles/GlobalStyles';
import {
  Grid,
  Row,
  Column,
  Box,
  Button,
  IconButton,
  ButtonGroup,
  Sidebar,
  SidebarLayout,
  Collapsible,
  TreeItem,
  Tooltip,
  Modal,
  ConfirmDialog,
  SnackbarProvider,
  useSnackbar,
  ContextMenu,
  Input,
  Textarea,
  Switch,
  Checkbox,
  Radio,
  RadioGroup,
  Select,
  MultiSelect,
  Loader,
  Skeleton,
  PageLoader,
  ContentLoader,
} from './components';
import { useGetData } from './hooks/useGetData';

// Icons for demo
const FolderIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path d="M14.5 3H7.71l-.85-.85L6.51 2h-5l-.5.5v11l.5.5h13l.5-.5v-10L14.5 3zm-.51 8.49V13h-12V7h12v4.49z"/>
  </svg>
);

const FileIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path d="M13.71 4.29l-3-3L10 1H4L3 2v12l1 1h9l1-1V5l-.29-.71zM13 14H4V2h5v4h4v8z"/>
  </svg>
);

const SettingsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path d="M9.1 4.4L8.6 2H7.4l-.5 2.4-.7.3-2-1.3-.9.8 1.3 2-.2.7-2.4.5v1.2l2.4.5.3.8-1.3 2 .8.8 2-1.3.8.3.4 2.3h1.2l.5-2.4.8-.3 2 1.3.8-.8-1.3-2 .3-.8 2.3-.4V7.4l-2.4-.5-.3-.8 1.3-2-.8-.8-2 1.3-.7-.2zM9.4 1l.5 2.4L12 2.1l2 2-1.4 2.1 2.4.4v2.8l-2.4.5L14 12l-2 2-2.1-1.4-.5 2.4H6.6l-.5-2.4L4 14l-2-2 1.4-2.1L1 9.4V6.6l2.4-.5L2 4l2-2 2.1 1.4.4-2.4h3zm-1.4 8a1 1 0 100-2 1 1 0 000 2z"/>
  </svg>
);

const MoreIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <circle cx="8" cy="3" r="1.5"/>
    <circle cx="8" cy="8" r="1.5"/>
    <circle cx="8" cy="13" r="1.5"/>
  </svg>
);

// Demo Content Component
const DemoContent: React.FC = () => {
  const { showSnackbar } = useSnackbar();
  
  // State
  const [modalOpen, setModalOpen] = useState(false);
  const [draggableModalOpen, setDraggableModalOpen] = useState(false);
  const [fullscreenModalOpen, setFullscreenModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pageLoading, setPageLoading] = useState(false);
  
  // Form state
  const [inputValue, setInputValue] = useState('');
  const [switchValue, setSwitchValue] = useState(false);
  const [checkboxValue, setCheckboxValue] = useState(false);
  const [radioValue, setRadioValue] = useState('option1');
  const [selectValue, setSelectValue] = useState('');
  const [multiSelectValue, setMultiSelectValue] = useState<string[]>([]);

  // API Demo
  const { data, isFetching, isError, refetch } = useGetData<{ title: string }[]>({
    apiUrl: 'https://jsonplaceholder.typicode.com/posts?_limit=3',
    enabled: true,
  });

  // Context menu items
  const contextMenuItems = [
    {
      id: 'new',
      label: 'New File',
      icon: <FileIcon />,
      shortcut: 'Ctrl+N',
      onClick: () => showSnackbar({ message: 'New File clicked', type: 'info' }),
    },
    {
      id: 'open',
      label: 'Open',
      icon: <FolderIcon />,
      children: [
        {
          id: 'open-recent',
          label: 'Recent Files',
          children: [
            { id: 'file1', label: 'document.tsx', onClick: () => {} },
            { id: 'file2', label: 'styles.css', onClick: () => {} },
            { id: 'file3', label: 'config.json', onClick: () => {} },
          ],
        },
        {
          id: 'open-folder',
          label: 'Open Folder...',
          onClick: () => {},
        },
      ],
    },
    { id: 'divider1', type: 'divider' as const },
    {
      id: 'settings',
      label: 'Settings',
      icon: <SettingsIcon />,
      shortcut: 'Ctrl+,',
      onClick: () => showSnackbar({ message: 'Settings clicked', type: 'info' }),
    },
    { id: 'divider2', type: 'divider' as const },
    {
      id: 'delete',
      label: 'Delete',
      danger: true,
      onClick: () => setConfirmOpen(true),
    },
  ];

  const selectOptions = [
    { value: 'react', label: 'React' },
    { value: 'vue', label: 'Vue' },
    { value: 'angular', label: 'Angular' },
    { value: 'svelte', label: 'Svelte' },
  ];

  return (
    <Column gap="24px" padding="24px" fullWidth>
      <PageLoader isLoading={pageLoading} text="Loading application..." />
      
      {/* Header */}
      <Row justify="space-between" align="center">
        <h1 style={{ margin: 0, fontSize: '24px' }}>VSCode Style UI Template</h1>
        <Row gap="8px">
          <ContextMenu trigger={
            <IconButton>
              <MoreIcon />
            </IconButton>
          } items={contextMenuItems} />
        </Row>
      </Row>

      {/* Buttons Section */}
      <Box title="Buttons" collapsible>
        <Column gap="16px">
          <Row gap="8px" wrap>
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="tertiary">Tertiary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="success">Success</Button>
            <Button disabled>Disabled</Button>
            <Button loading>Loading</Button>
          </Row>
          
          <Row gap="8px" wrap>
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </Row>
          
          <Row gap="8px">
            <ButtonGroup attached>
              <Button variant="secondary">Left</Button>
              <Button variant="secondary">Center</Button>
              <Button variant="secondary">Right</Button>
            </ButtonGroup>
          </Row>
          
          <Row gap="8px">
            <Tooltip content="This is a tooltip">
              <Button variant="tertiary">Hover me</Button>
            </Tooltip>
          </Row>
        </Column>
      </Box>

      {/* Forms Section */}
      <Grid columns={2} gap="24px">
        <Box title="Form Inputs" collapsible>
          <Column gap="16px">
            <Input
              label="Text Input"
              placeholder="Enter text..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              fullWidth
            />
            <Input
              label="With Error"
              error="This field is required"
              placeholder="Error state..."
              fullWidth
            />
            <Textarea
              label="Textarea"
              placeholder="Enter description..."
              fullWidth
            />
            <Select
              label="Select"
              options={selectOptions}
              value={selectValue}
              onChange={setSelectValue}
              placeholder="Choose a framework..."
              fullWidth
              searchable
            />
            <MultiSelect
              label="Multi Select"
              options={selectOptions}
              value={multiSelectValue}
              onChange={setMultiSelectValue}
              placeholder="Choose frameworks..."
              fullWidth
              searchable
            />
          </Column>
        </Box>

        <Box title="Toggles & Checks" collapsible>
          <Column gap="16px">
            <Switch
              label="Toggle Switch"
              checked={switchValue}
              onChange={(e) => setSwitchValue(e.target.checked)}
            />
            <Checkbox
              label="Checkbox Option"
              checked={checkboxValue}
              onChange={(e) => setCheckboxValue(e.target.checked)}
            />
            <RadioGroup
              name="demo-radio"
              value={radioValue}
              onChange={setRadioValue}
            >
              <Radio value="option1" label="Option 1" />
              <Radio value="option2" label="Option 2" />
              <Radio value="option3" label="Option 3" />
            </RadioGroup>
          </Column>
        </Box>
      </Grid>

      {/* Modals Section */}
      <Box title="Modals & Dialogs">
        <Row gap="8px" wrap>
          <Button onClick={() => setModalOpen(true)}>Open Modal</Button>
          <Button variant="secondary" onClick={() => setDraggableModalOpen(true)}>
            Draggable Modal
          </Button>
          <Button variant="tertiary" onClick={() => setFullscreenModalOpen(true)}>
            Fullscreen Modal
          </Button>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            Confirm Dialog
          </Button>
        </Row>
      </Box>

      {/* Snackbars Section */}
      <Box title="Snackbars">
        <Row gap="8px" wrap>
          <Button 
            variant="secondary"
            onClick={() => showSnackbar({ 
              message: 'This is an info message', 
              type: 'info',
              duration: 3000 
            })}
          >
            Info Toast
          </Button>
          <Button 
            variant="success"
            onClick={() => showSnackbar({ 
              message: 'Operation successful!', 
              type: 'success',
              duration: 3000 
            })}
          >
            Success Toast
          </Button>
          <Button 
            variant="tertiary"
            onClick={() => showSnackbar({ 
              message: 'Warning: Check your input', 
              type: 'warning',
              duration: 5000 
            })}
          >
            Warning Toast
          </Button>
          <Button 
            variant="danger"
            onClick={() => showSnackbar({ 
              message: 'Error occurred!', 
              type: 'error',
              duration: 0, // Manual dismiss
              action: {
                label: 'Retry',
                onClick: () => console.log('Retrying...'),
              }
            })}
          >
            Error Toast (Manual)
          </Button>
        </Row>
      </Box>

      {/* Loaders Section */}
      <Box title="Loaders">
        <Row gap="24px" wrap align="center">
          <Column align="center" gap="8px">
            <Loader variant="spinner" size="md" />
            <span>Spinner</span>
          </Column>
          <Column align="center" gap="8px">
            <Loader variant="dots" size="md" />
            <span>Dots</span>
          </Column>
          <Column align="center" gap="8px">
            <Loader variant="pulse" size="md" />
            <span>Pulse</span>
          </Column>
          <Column align="center" gap="8px">
            <Loader variant="bars" size="md" />
            <span>Bars</span>
          </Column>
          <Button onClick={() => {
            setPageLoading(true);
            setTimeout(() => setPageLoading(false), 2000);
          }}>
            Show Page Loader
          </Button>
        </Row>
        
        <Row gap="16px" style={{ marginTop: '16px' }}>
          <Skeleton width="200px" height="20px" variant="text" />
          <Skeleton width="50px" height="50px" variant="circular" />
          <Skeleton width="100%" height="80px" variant="rectangular" />
        </Row>
      </Box>

      {/* API Data Demo */}
      <Box title="API Data (useGetData hook)" collapsible>
        <ContentLoader isLoading={isFetching} minHeight="100px">
          {isError ? (
            <Column gap="8px" align="center">
              <span style={{ color: 'var(--color-error)' }}>Error loading data</span>
              <Button size="sm" onClick={refetch}>Retry</Button>
            </Column>
          ) : (
            <Column gap="8px">
              {data?.map((post, index) => (
                <Box key={index} variant="outlined" padding="8px">
                  {post.title}
                </Box>
              ))}
              <Button size="sm" variant="tertiary" onClick={refetch}>
                Refetch
              </Button>
            </Column>
          )}
        </ContentLoader>
      </Box>

      {/* Tree View Demo */}
      <Box title="Tree View (Collapsible)" collapsible>
        <Collapsible title="src" icon={<FolderIcon />} defaultOpen>
          <Collapsible title="components" icon={<FolderIcon />} indent={1}>
            <TreeItem label="Button.tsx" icon={<FileIcon />} indent={2} onClick={() => {}} />
            <TreeItem label="Modal.tsx" icon={<FileIcon />} indent={2} onClick={() => {}} />
            <TreeItem label="Input.tsx" icon={<FileIcon />} indent={2} onClick={() => {}} />
          </Collapsible>
          <Collapsible title="hooks" icon={<FolderIcon />} indent={1}>
            <TreeItem label="useGetData.ts" icon={<FileIcon />} indent={2} onClick={() => {}} />
          </Collapsible>
          <TreeItem label="App.tsx" icon={<FileIcon />} indent={1} onClick={() => {}} />
          <TreeItem label="main.tsx" icon={<FileIcon />} indent={1} onClick={() => {}} />
        </Collapsible>
      </Box>

      {/* Modals */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Standard Modal"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={() => setModalOpen(false)}>Confirm</Button>
          </>
        }
      >
        <p>This is a standard centered modal with overlay.</p>
        <Input label="Example Input" placeholder="Type something..." fullWidth />
      </Modal>

      <Modal
        isOpen={draggableModalOpen}
        onClose={() => setDraggableModalOpen(false)}
        title="Draggable Modal"
        variant="draggable"
        showOverlay={false}
      >
        <p>This modal can be dragged around and doesn't block the rest of the UI.</p>
      </Modal>

      <Modal
        isOpen={fullscreenModalOpen}
        onClose={() => setFullscreenModalOpen(false)}
        title="Fullscreen Modal"
        variant="fullscreen"
      >
        <Column gap="16px">
          <p>This is a fullscreen modal.</p>
          <Button onClick={() => setFullscreenModalOpen(false)}>Close</Button>
        </Column>
      </Modal>

      <ConfirmDialog
        isOpen={confirmOpen}
        onConfirm={() => {
          showSnackbar({ message: 'Confirmed!', type: 'success', duration: 3000 });
          setConfirmOpen(false);
        }}
        onCancel={() => setConfirmOpen(false)}
        title="Confirm Action"
        message="Are you sure you want to proceed with this action? This cannot be undone."
        variant="danger"
        confirmText="Delete"
        cancelText="Cancel"
      />
    </Column>
  );
};

// Main App with Sidebar Layout
const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyles theme={theme}/>
      <SnackbarProvider>
        <SidebarLayout
          leftSidebar={
            <Sidebar
              position="left"
              defaultWidth={260}
              minWidth={200}
              maxWidth={400}
              collapsible
              resizable
              header={<span style={{ fontWeight: 600 }}>EXPLORER</span>}
            >
              <Collapsible title="PROJECT" defaultOpen>
                <TreeItem label="package.json" icon={<FileIcon />} onClick={() => {}} />
                <TreeItem label="tsconfig.json" icon={<FileIcon />} onClick={() => {}} />
                <TreeItem label="vite.config.ts" icon={<FileIcon />} onClick={() => {}} />
              </Collapsible>
            </Sidebar>
          }
        >
          <DemoContent />
        </SidebarLayout>
      </SnackbarProvider>
    </ThemeProvider>
  );
};

export default App;