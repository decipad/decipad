import { ReplicateModels } from '@decipad/shared-config';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import axios from 'axios';
import { useState } from 'react';
import ImageDisplay from './ImageDisplay';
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

const galleryStyle = css`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 10px;
  padding: 10px;
`;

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
        fn: selectedDropdownValue, // Only for replicate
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

  const renderImageDisplays = () => {
    let count = 50; // Default for Giphy and Unsplash
    if (apiSource === 'replicate') {
      const model = ReplicateModels.find((m) => m.label === selectedModel);
      count = model ? model.outputs : 4; // Default to 4 if model not found
    }

    return loading
      ? Array.from({ length: count }, (_, index) => (
          <ImageDisplay
            key={index}
            alt={'Loading...'}
            insertFromPreview={noop}
          />
        ))
      : imageUrls.map((url, index) => (
          <ImageDisplay
            insertFromPreview={insertFromPreview}
            key={index}
            src={url}
            alt={'Image from API'}
          />
        ));
  };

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
        <div css={galleryStyle}>{renderImageDisplays()}</div>
      )}
      {err && <p>{err}</p>}
    </>
  );
};
