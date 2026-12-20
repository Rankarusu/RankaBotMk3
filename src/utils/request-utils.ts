import axios from 'axios';
import { DanbooruPost, Rule34Post } from '../models';

export class RequestUtils {
  public static async getBooruPosts<T extends DanbooruPost | Rule34Post>(
    url: string,
    tags: string[],
    limit = 100
  ): Promise<T[]> {
    const response = await axios.get(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'axios',
      },
      params: {
        limit,
        tags: tags.join(' '),
        json: 1,
      },
    });

    // the booru APIs return a plain string when there are no results
    return Array.isArray(response.data) ? response.data : [];
  }
}
