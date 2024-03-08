import { ReplicateModels } from '@decipad/shared-config';
import axios from 'axios';
import { useState } from 'react';
import { ImageGallery } from './ImageGallery';
import SearchForm from './SearchForm';

type ApiSource = 'giphy' | 'unsplash' | 'replicate';

type ImageSearchProps = {
  insertFromPreview: (url: string, type: 'api' | 'ai') => void;
  apiSource: ApiSource;
  apiKey?: string;
  workspaceId: string;
};

const placeholders = {
  giphy: `Search gifs...`,
  unsplash: `Search images...`,
  replicate: 'Generate with AI...',
};

export const ImageSearch = ({
  insertFromPreview,
  apiSource,
  apiKey,
  workspaceId,
}: ImageSearchProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [imageUrls, setImageUrls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const handleSearchChange = (src: string) => {
    setSearchTerm(src);
  };

  const handleSearchSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
    selectedDropdownValue = ''
  ) => {
    e.preventDefault();
    setLoading(true);
    setSelectedModel(selectedDropdownValue); // Update the state with the selected model

    const apiEndpoints = {
      giphy: `/api/image/gif`,
      unsplash: `/api/image/stock`,
      replicate: '/api/image/generate',
    };

    const url = apiEndpoints[apiSource];

    try {
      setErr('');
      const response = await axios.post(url, {
        prompt: searchTerm,
        fn: selectedDropdownValue,
        workspaceId,
      });
      setImageUrls(response.data.images);
    } catch (error) {
      setImageUrls([]);
      setErr('Failed to fetch images. Please try again.');
      console.error('Error fetching images: ', error);
    }
    setLoading(false);
  };

  // Determine the count for the loading placeholders or the actual images
  let count = 50;
  if (apiSource === 'replicate') {
    const model = ReplicateModels.find((m) => m.label === selectedModel);
    count = model ? model.outputs : 4; // Default to 4 if model not found
  }

  return !apiKey ? (
    <p>
      There was a problem on our side. Please report it to our support staff
    </p>
  ) : (
    <>
      <SearchForm
        searchTerm={searchTerm}
        placeholder={placeholders[apiSource]}
        onSearchChange={handleSearchChange}
        onSearchSubmit={handleSearchSubmit}
        label={apiSource === 'replicate' ? 'Generate' : 'Search'}
        dropdownChoices={
          apiSource === 'replicate' ? ReplicateModels : undefined
        }
      />
      {(loading || imageUrls.length > 0) && (
        <ImageGallery
          imageUrls={imageUrls}
          loading={loading}
          count={count}
          insertFromPreview={insertFromPreview}
        />
      )}
      {err && <p>{err}</p>}
    </>
  );
};
