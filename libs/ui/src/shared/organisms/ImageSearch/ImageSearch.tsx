import { ReplicateModels } from '@decipad/shared-config';
import axios from 'axios';
import { useState } from 'react';
import { JellyBeans } from '../../atoms/Jellybeans/Jellybeans';
import { ImageGallery } from './ImageGallery';
import SearchForm from './SearchForm';

type ApiSource = 'giphy' | 'unsplash' | 'replicate';

type ImageSearchProps = {
  insertFromPreview: (url: string, type: 'api' | 'ai') => void;
  apiSource: ApiSource;
  apiKey?: string;
  beans?: string[];
  workspaceId: string;
};

const placeholders = {
  giphy: `Search Giphy [enter to search]`,
  unsplash: `Search Unsplash [enter to search]`,
  replicate: 'Generate AI with Replicate',
};

export const ImageSearch = ({
  insertFromPreview,
  apiSource,
  apiKey,
  workspaceId,
  beans,
}: ImageSearchProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [imageUrls, setImageUrls] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSearchChange = (src: string) => {
    setSearchTerm(src);
  };

  const handleSearchSubmit = async (
    selectedDropdownValue = '',
    text = searchTerm
  ) => {
    setLoading(true);
    setSelectedModel(selectedDropdownValue); // Update the state with the selected model

    const apiEndpoints = {
      giphy: `/api/image/gif`,
      unsplash: `/api/image/stock`,
      replicate: '/api/image/generate',
    };

    const url = apiEndpoints[apiSource];

    try {
      const response = await axios.post(url, {
        prompt: text,
        fn: selectedDropdownValue,
        workspaceId,
      });
      setImageUrls(response.data.images);
      setLoading(false);
    } catch (error) {
      console.error(error, searchTerm);
      setImageUrls([]);
      setLoading(false);
      console.error('Error fetching images: ', error);
    }
  };

  // Determine the count for the loading placeholders or the actual images
  let count = 50;
  if (apiSource === 'replicate') {
    const model = ReplicateModels.find(
      (m: { label: string }) => m.label === selectedModel
    );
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
        showButton={!beans}
        dropdownChoices={
          apiSource === 'replicate' ? ReplicateModels : undefined
        }
        disabled={loading}
      />
      {beans && (
        <JellyBeans
          beans={beans.map((text) => ({
            text,
            onClick: () => {
              handleSearchChange(text);
              handleSearchSubmit('', text);
            },
          }))}
        />
      )}
      <ImageGallery
        imageUrls={imageUrls}
        loading={loading}
        apiSource={apiSource}
        count={count}
        insertFromPreview={insertFromPreview}
      />
    </>
  );
};
